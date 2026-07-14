from __future__ import annotations
from typing import Generator

from config import settings


def chunk_text(
    text: str,
    chunk_size: int = None,
    overlap: int = None,
) -> list[str]:
    """
    Split text into overlapping chunks by word count.
    Returns list of string chunks.
    """
    chunk_size = chunk_size or settings.chunk_size
    overlap = overlap or settings.chunk_overlap

    words = text.split()
    if not words:
        return []

    chunks = []
    start = 0
    while start < len(words):
        end = min(start + chunk_size, len(words))
        chunk = " ".join(words[start:end])
        if len(chunk.strip()) > 20:
            chunks.append(chunk)
        if end == len(words):
            break
        start += chunk_size - overlap

    return chunks


def chunk_documents(documents: list[dict]) -> list[dict]:
    """
    Given a list of {content, metadata} dicts,
    split each into chunks and return enriched list.
    """
    chunked = []
    for doc in documents:
        text = doc.get("content", "")
        metadata = doc.get("metadata", {})
        chunks = chunk_text(text)
        for i, chunk in enumerate(chunks):
            chunked.append({
                "content": chunk,
                "metadata": {**metadata, "chunk_index": i, "total_chunks": len(chunks)},
            })
    return chunked
