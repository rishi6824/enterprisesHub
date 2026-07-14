from __future__ import annotations
import logging
from functools import lru_cache
from typing import Union

logger = logging.getLogger(__name__)


@lru_cache(maxsize=1)
def _load_model(model_name: str):
    from sentence_transformers import SentenceTransformer
    logger.info(f"Loading embedding model: {model_name}")
    model = SentenceTransformer(model_name)
    logger.info("Embedding model loaded.")
    return model


class EmbeddingModel:
    def __init__(self, model_name: str = None):
        from config import settings
        self.model_name = model_name or settings.embedding_model
        self._model = None

    def _get_model(self):
        if self._model is None:
            self._model = _load_model(self.model_name)
        return self._model

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        if not texts:
            return []
        model = self._get_model()
        embeddings = model.encode(texts, show_progress_bar=False, normalize_embeddings=True)
        return embeddings.tolist()

    def embed_query(self, query: str) -> list[float]:
        model = self._get_model()
        embedding = model.encode([query], show_progress_bar=False, normalize_embeddings=True)
        return embedding[0].tolist()


# Singleton
_embedder: EmbeddingModel | None = None


def get_embedder() -> EmbeddingModel:
    global _embedder
    if _embedder is None:
        _embedder = EmbeddingModel()
    return _embedder
