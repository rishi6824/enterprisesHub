from __future__ import annotations
import json
import logging
from pathlib import Path

import chromadb
from chromadb.config import Settings as ChromaSettings

from config import settings

logger = logging.getLogger(__name__)

_client: chromadb.PersistentClient | None = None
_collection = None


def _get_client():
    global _client
    if _client is None:
        Path(settings.chroma_dir).mkdir(parents=True, exist_ok=True)
        _client = chromadb.PersistentClient(
            path=settings.chroma_dir,
            settings=ChromaSettings(anonymized_telemetry=False),
        )
    return _client


def _get_collection():
    global _collection
    if _collection is None:
        client = _get_client()
        _collection = client.get_or_create_collection(
            name=settings.chroma_collection,
            metadata={"hnsw:space": "cosine"},
        )
    return _collection


def add_documents(
    source_id: str,
    chunks: list[dict],          # list of { content, metadata }
    embeddings: list[list[float]],
) -> int:
    """Index documents into ChromaDB under a given source_id."""
    collection = _get_collection()

    ids = [f"{source_id}_{i}" for i in range(len(chunks))]
    documents = [c["content"] for c in chunks]
    metadatas = []
    for c in chunks:
        meta = {**c.get("metadata", {}), "source_id": source_id}
        # ChromaDB requires string/int/float/bool values
        meta = {k: (json.dumps(v) if isinstance(v, (list, dict)) else str(v))
                for k, v in meta.items()}
        metadatas.append(meta)

    collection.upsert(
        ids=ids,
        documents=documents,
        embeddings=embeddings,
        metadatas=metadatas,
    )
    logger.info(f"Indexed {len(chunks)} chunks for source {source_id}")
    return len(chunks)


def search(
    query_embedding: list[float],
    source_ids: list[str] | None = None,
    top_k: int = None,
) -> list[dict]:
    """
    Search ChromaDB for nearest neighbours.
    Returns list of { content, metadata, distance, source_id }
    """
    top_k = top_k or settings.top_k_results
    collection = _get_collection()

    where = {"source_id": {"$in": source_ids}} if source_ids else None

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=top_k,
        where=where,
        include=["documents", "metadatas", "distances"],
    )

    hits = []
    for i in range(len(results["documents"][0])):
        hits.append({
            "content": results["documents"][0][i],
            "metadata": results["metadatas"][0][i],
            "distance": results["distances"][0][i],
            "source_id": results["metadatas"][0][i].get("source_id", ""),
        })
    return hits


def delete_source(source_id: str) -> int:
    """Remove all vectors belonging to a source."""
    collection = _get_collection()
    results = collection.get(where={"source_id": source_id}, include=["documents"])
    ids = results.get("ids", [])
    if ids:
        collection.delete(ids=ids)
    logger.info(f"Deleted {len(ids)} vectors for source {source_id}")
    return len(ids)


def count_source(source_id: str) -> int:
    collection = _get_collection()
    results = collection.get(where={"source_id": source_id}, include=["documents"])
    return len(results.get("ids", []))
