from __future__ import annotations
import logging
from typing import AsyncGenerator

from openai import AsyncOpenAI

from config import settings

logger = logging.getLogger(__name__)

RAG_SYSTEM_PROMPT = """You are an intelligent AI assistant that answers questions
based strictly on the provided context. If the answer is not in the context,
say "I don't have enough information to answer that from the available sources."
Do not make up information. Be concise, accurate, and helpful.
"""

RAG_PROMPT_TEMPLATE = """Use only the following context to answer the question.

--- CONTEXT START ---
{context}
--- CONTEXT END ---

Question: {question}

Answer:"""

SQL_PROMPT_TEMPLATE = """You are a SQL expert. Generate a valid SQL query for the
following question based on the schema provided.

Schema:
{schema}

Question: {question}

Return ONLY the SQL query, no explanation, no markdown fences."""


def _build_client() -> AsyncOpenAI:
    return AsyncOpenAI(
        base_url=settings.openrouter_base_url,
        api_key=settings.openrouter_api_key,
        default_headers={
            "HTTP-Referer": "https://github.com/enterprise-rag",
            "X-Title": "Enterprise RAG Assistant",
        },
    )


async def generate_answer(
    question: str,
    context_chunks: list[str],
    model: str | None = None,
) -> AsyncGenerator[str, None]:
    """Stream an answer given a question and list of context chunks."""
    client = _build_client()
    model = model or settings.default_model
    context = "\n\n---\n\n".join(context_chunks)
    prompt = RAG_PROMPT_TEMPLATE.format(context=context, question=question)

    stream = await client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": RAG_SYSTEM_PROMPT},
            {"role": "user", "content": prompt},
        ],
        stream=True,
        temperature=0.3,
        max_tokens=1500,
    )

    async for chunk in stream:
        delta = chunk.choices[0].delta.content
        if delta:
            yield delta


async def generate_sql(
    question: str,
    schema: str,
    model: str | None = None,
) -> str:
    """Generate a SQL query from a natural language question."""
    client = _build_client()
    model = model or settings.default_model
    prompt = SQL_PROMPT_TEMPLATE.format(schema=schema, question=question)

    response = await client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.1,
        max_tokens=500,
    )
    return response.choices[0].message.content.strip()


async def classify_question(
    question: str,
    available_sources: list[dict],
    model: str | None = None,
) -> list[str]:
    """
    Router: Given a question and list of available sources,
    return the source IDs most likely to contain the answer.
    """
    client = _build_client()
    model = model or settings.default_model

    sources_desc = "\n".join(
        f"- ID: {s['id']} | Type: {s['source_type']} | Name: {s['name']}"
        for s in available_sources
    )

    prompt = f"""You are a routing agent. Given a user question and a list of data sources,
select the source ID(s) that are most likely to contain the answer.

Available sources:
{sources_desc}

Question: {question}

Return ONLY a comma-separated list of source IDs (no explanation). If all sources
could be relevant, return "ALL"."""

    response = await client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.0,
        max_tokens=100,
    )
    raw = response.choices[0].message.content.strip()

    if raw.upper() == "ALL" or not raw:
        return [s["id"] for s in available_sources]

    selected = [sid.strip() for sid in raw.split(",")]
    valid_ids = {s["id"] for s in available_sources}
    return [sid for sid in selected if sid in valid_ids] or [s["id"] for s in available_sources]
