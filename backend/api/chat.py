from __future__ import annotations
import json
import logging
import time
import uuid
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from db.models import Source, ChatMessage, QueryLog, get_db
from agents.router import RouterAgent
from config import settings

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/chat", tags=["chat"])


class ChatRequest(BaseModel):
    question: str
    session_id: Optional[str] = None
    source_ids: Optional[List[str]] = None  # None = auto-route all sources
    model: Optional[str] = None


class NL2SQLRequest(BaseModel):
    question: str
    schema: str
    model: Optional[str] = None


async def _get_ready_sources(db: AsyncSession) -> list[dict]:
    result = await db.execute(
        select(Source).where(Source.status == "ready")
    )
    sources = result.scalars().all()
    return [{"id": s.id, "name": s.name, "source_type": s.source_type} for s in sources]


@router.post("/stream")
async def chat_stream(req: ChatRequest, db: AsyncSession = Depends(get_db)):
    """
    SSE streaming endpoint. Yields JSON-encoded events:
      data: {"type": "source_ids", "data": [...]}
      data: {"type": "token", "data": "..."}
      data: {"type": "citations", "data": [...]}
      data: {"type": "done"}
    """
    session_id = req.session_id or str(uuid.uuid4())
    available_sources = await _get_ready_sources(db)

    if not available_sources:
        async def no_sources():
            yield f"data: {json.dumps({'type': 'error', 'data': 'No sources indexed yet. Please add a website or upload a file first.'})}\n\n"
        return StreamingResponse(no_sources(), media_type="text/event-stream")

    agent = RouterAgent()
    start_time = time.time()
    answer_tokens = []
    citations = []

    async def event_generator():
        nonlocal citations
        async for event in agent.run(
            question=req.question,
            available_sources=available_sources,
            pinned_source_ids=req.source_ids,
            model=req.model,
        ):
            if event["type"] == "token":
                answer_tokens.append(event["data"])
            elif event["type"] == "citations":
                citations = event["data"]
            yield f"data: {json.dumps(event)}\n\n"

        # Persist to DB
        latency_ms = (time.time() - start_time) * 1000
        full_answer = "".join(answer_tokens)

        user_msg = ChatMessage(
            session_id=session_id,
            role="user",
            content=req.question,
        )
        ai_msg = ChatMessage(
            session_id=session_id,
            role="assistant",
            content=full_answer,
            sources_used=json.dumps(citations),
        )
        log = QueryLog(
            question=req.question,
            answer_length=len(full_answer),
            sources_queried=json.dumps(citations),
            model_used=req.model or settings.default_model,
            latency_ms=latency_ms,
        )
        db.add_all([user_msg, ai_msg, log])
        await db.commit()

    return StreamingResponse(event_generator(), media_type="text/event-stream")


@router.get("/history")
async def get_history(
    session_id: Optional[str] = None,
    limit: int = 50,
    db: AsyncSession = Depends(get_db),
):
    query = select(ChatMessage).order_by(ChatMessage.created_at.desc()).limit(limit)
    if session_id:
        query = query.where(ChatMessage.session_id == session_id)
    result = await db.execute(query)
    messages = result.scalars().all()
    return [
        {
            "id": m.id,
            "session_id": m.session_id,
            "role": m.role,
            "content": m.content,
            "sources_used": json.loads(m.sources_used) if m.sources_used else [],
            "created_at": m.created_at.isoformat() if m.created_at else None,
        }
        for m in reversed(messages)
    ]


@router.post("/nl2sql")
async def nl2sql(req: NL2SQLRequest):
    """Generate a SQL query from a natural language question."""
    from rag.llm import generate_sql
    try:
        sql = await generate_sql(req.question, req.schema, req.model)
        return {"sql": sql, "question": req.question}
    except Exception as e:
        raise HTTPException(500, f"SQL generation failed: {str(e)}")
