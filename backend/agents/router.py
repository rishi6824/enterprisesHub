from __future__ import annotations
import logging
from typing import AsyncGenerator

from rag import llm as llm_client
from rag import retriever
from rag.embedder import get_embedder
from config import settings

logger = logging.getLogger(__name__)


class RouterAgent:
    """
    Multi-source router agent:
    1. Classify which source(s) are relevant to the question
    2. Retrieve top-k chunks from those sources
    3. Stream the answer using OpenRouter LLM
    """

    async def run(
        self,
        question: str,
        available_sources: list[dict],
        pinned_source_ids: list[str] | None = None,
        model: str | None = None,
    ) -> AsyncGenerator[dict, None]:
        """
        Yields dicts:
          { type: "source_ids", data: [...] }
          { type: "token", data: "..." }
          { type: "citations", data: [...] }
          { type: "done" }
        """
        embedder = get_embedder()

        # Step 1: Route to relevant sources
        if pinned_source_ids:
            selected_ids = pinned_source_ids
        elif available_sources:
            selected_ids = await llm_client.classify_question(
                question, available_sources, model
            )
        else:
            yield {"type": "error", "data": "No sources are indexed yet."}
            return

        yield {"type": "source_ids", "data": selected_ids}
        logger.info(f"Router selected sources: {selected_ids}")

        # Step 2: Embed the query
        query_embedding = embedder.embed_query(question)

        # Step 3: Retrieve context
        hits = retriever.search(
            query_embedding,
            source_ids=selected_ids,
            top_k=settings.top_k_results,
        )

        if not hits:
            yield {
                "type": "token",
                "data": "I couldn't find relevant information in the connected sources.",
            }
            yield {"type": "done"}
            return

        context_chunks = [h["content"] for h in hits]
        citations = list({h["source_id"] for h in hits})

        # Step 4: Stream answer
        async for token in llm_client.generate_answer(question, context_chunks, model):
            yield {"type": "token", "data": token}

        yield {"type": "citations", "data": citations}
        yield {"type": "done"}
