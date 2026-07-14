from __future__ import annotations
import asyncio
import logging
import shutil
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from db.models import Source, get_db
from connectors import website as web_connector
from connectors import excel as excel_connector
from connectors import pdf as pdf_connector
from rag.chunker import chunk_documents
from rag.embedder import get_embedder
from rag import retriever as vector_store
from config import settings

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/sources", tags=["sources"])

UPLOAD_DIR = Path(__file__).resolve().parent.parent / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)


class WebsiteRequest(BaseModel):
    url: str
    name: Optional[str] = None
    max_pages: Optional[int] = None


# ── Background indexing tasks ──────────────────────────────────────────────────

async def _index_website(source_id: str, url: str, max_pages: int):
    from db.models import AsyncSessionLocal
    async with AsyncSessionLocal() as db:
        source = await db.get(Source, source_id)
        try:
            source.status = "indexing"
            await db.commit()

            pages = await asyncio.to_thread(
                web_connector.crawl_website, url, max_pages
            )

            docs = [{"content": p["content"],
                     "metadata": {"url": p["url"], "title": p["title"]}}
                    for p in pages]

            chunked = chunk_documents(docs)
            embedder = get_embedder()
            texts = [c["content"] for c in chunked]
            embeddings = await asyncio.to_thread(embedder.embed_documents, texts)

            await asyncio.to_thread(
                vector_store.add_documents, source_id, chunked, embeddings
            )

            source.status = "ready"
            source.page_count = len(pages)
            source.chunk_count = len(chunked)
        except Exception as e:
            logger.error(f"Website indexing failed for {source_id}: {e}")
            source.status = "error"
            source.error_message = str(e)
        await db.commit()


async def _index_file(source_id: str, filepath: Path, source_type: str):
    from db.models import AsyncSessionLocal
    async with AsyncSessionLocal() as db:
        source = await db.get(Source, source_id)
        try:
            source.status = "indexing"
            await db.commit()

            if source_type == "pdf":
                docs = await asyncio.to_thread(pdf_connector.load_pdf, filepath)
            else:
                docs = await asyncio.to_thread(excel_connector.load_excel, filepath)

            chunked = chunk_documents(docs)
            embedder = get_embedder()
            texts = [c["content"] for c in chunked]
            embeddings = await asyncio.to_thread(embedder.embed_documents, texts)

            await asyncio.to_thread(
                vector_store.add_documents, source_id, chunked, embeddings
            )

            source.status = "ready"
            source.page_count = len(docs)
            source.chunk_count = len(chunked)
        except Exception as e:
            logger.error(f"File indexing failed for {source_id}: {e}")
            source.status = "error"
            source.error_message = str(e)
        await db.commit()


# ── Endpoints ──────────────────────────────────────────────────────────────────

@router.post("/website")
async def add_website(
    req: WebsiteRequest,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
):
    source = Source(
        name=req.name or req.url,
        source_type="website",
        url_or_path=req.url,
        status="pending",
    )
    db.add(source)
    await db.commit()
    await db.refresh(source)

    background_tasks.add_task(
        _index_website,
        source.id,
        req.url,
        req.max_pages or settings.max_crawl_pages,
    )
    return {"id": source.id, "status": "pending", "message": "Website indexing started"}


@router.post("/file")
async def upload_file(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    name: Optional[str] = Form(None),
    db: AsyncSession = Depends(get_db),
):
    suffix = Path(file.filename).suffix.lower()
    if suffix not in {".pdf", ".xlsx", ".xls", ".csv"}:
        raise HTTPException(400, "Unsupported file type. Allowed: pdf, xlsx, xls, csv")

    source_type = "pdf" if suffix == ".pdf" else "excel"
    dest = UPLOAD_DIR / file.filename
    with open(dest, "wb") as f:
        shutil.copyfileobj(file.file, f)

    source = Source(
        name=name or file.filename,
        source_type=source_type,
        url_or_path=str(dest),
        status="pending",
    )
    db.add(source)
    await db.commit()
    await db.refresh(source)

    background_tasks.add_task(_index_file, source.id, dest, source_type)
    return {"id": source.id, "status": "pending", "message": "File indexing started"}


@router.get("")
async def list_sources(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Source).order_by(Source.created_at.desc()))
    sources = result.scalars().all()
    return [
        {
            "id": s.id,
            "name": s.name,
            "source_type": s.source_type,
            "url_or_path": s.url_or_path,
            "status": s.status,
            "page_count": s.page_count,
            "chunk_count": s.chunk_count,
            "error_message": s.error_message,
            "created_at": s.created_at.isoformat() if s.created_at else None,
        }
        for s in sources
    ]


@router.get("/{source_id}")
async def get_source(source_id: str, db: AsyncSession = Depends(get_db)):
    source = await db.get(Source, source_id)
    if not source:
        raise HTTPException(404, "Source not found")
    return {
        "id": source.id,
        "name": source.name,
        "source_type": source.source_type,
        "status": source.status,
        "page_count": source.page_count,
        "chunk_count": source.chunk_count,
    }


@router.delete("/{source_id}")
async def delete_source(source_id: str, db: AsyncSession = Depends(get_db)):
    source = await db.get(Source, source_id)
    if not source:
        raise HTTPException(404, "Source not found")

    await asyncio.to_thread(vector_store.delete_source, source_id)
    await db.delete(source)
    await db.commit()
    return {"message": "Source deleted successfully"}
