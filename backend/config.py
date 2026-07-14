from pydantic_settings import BaseSettings
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent


class Settings(BaseSettings):
    # OpenRouter
    openrouter_api_key: str = ""
    openrouter_base_url: str = "https://openrouter.ai/api/v1"
    default_model: str = "deepseek/deepseek-chat"

    # Embedding model
    embedding_model: str = "sentence-transformers/all-MiniLM-L6-v2"

    # ChromaDB
    chroma_dir: str = str(BASE_DIR / "vector_db")
    chroma_collection: str = "rag_documents"

    # SQLite
    database_url: str = f"sqlite+aiosqlite:///{BASE_DIR}/metadata.db"

    # Crawling
    max_crawl_pages: int = 50
    crawl_timeout: int = 10
    request_delay: float = 0.5

    # Chunking
    chunk_size: int = 500
    chunk_overlap: int = 50

    # Retrieval
    top_k_results: int = 6

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
