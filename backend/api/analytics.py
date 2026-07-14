from __future__ import annotations
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from db.models import QueryLog, Source, get_db

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/stats")
async def get_stats(db: AsyncSession = Depends(get_db)):
    total_sources = (await db.execute(
        select(func.count(Source.id))
    )).scalar() or 0

    ready_sources = (await db.execute(
        select(func.count(Source.id)).where(Source.status == "ready")
    )).scalar() or 0

    total_queries = (await db.execute(
        select(func.count(QueryLog.id))
    )).scalar() or 0

    avg_latency = (await db.execute(
        select(func.avg(QueryLog.latency_ms))
    )).scalar() or 0

    total_chunks = (await db.execute(
        select(func.sum(Source.chunk_count))
    )).scalar() or 0

    return {
        "total_sources": total_sources,
        "ready_sources": ready_sources,
        "total_queries": total_queries,
        "avg_latency_ms": round(avg_latency, 1),
        "total_chunks_indexed": total_chunks,
    }


@router.get("/queries")
async def get_recent_queries(limit: int = 20, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(QueryLog)
        .order_by(desc(QueryLog.created_at))
        .limit(limit)
    )
    logs = result.scalars().all()
    return [
        {
            "id": q.id,
            "question": q.question,
            "model_used": q.model_used,
            "latency_ms": q.latency_ms,
            "answer_length": q.answer_length,
            "created_at": q.created_at.isoformat() if q.created_at else None,
        }
        for q in logs
    ]


@router.get("/sources-breakdown")
async def get_sources_breakdown(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Source))
    sources = result.scalars().all()
    by_type: dict[str, int] = {}
    for s in sources:
        by_type[s.source_type] = by_type.get(s.source_type, 0) + 1
    return {"breakdown": by_type}
