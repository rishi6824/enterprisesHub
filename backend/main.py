from __future__ import annotations
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from db.models import init_db
from rag.embedder import get_embedder
from api.sources import router as sources_router
from api.chat import router as chat_router
from api.analytics import router as analytics_router
from api.bi import router as bi_router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Initialising database...")
    await init_db()
    logger.info("Pre-loading embedding model...")
    get_embedder()  # warms up the model
    logger.info("✅ Enterprise RAG Platform is ready.")
    yield
    # Shutdown
    logger.info("Shutting down...")


app = FastAPI(
    title="Enterprise RAG Platform",
    description="Multi-source AI assistant powered by OpenRouter & ChromaDB",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(sources_router)
app.include_router(chat_router)
app.include_router(analytics_router)
app.include_router(bi_router)


@app.get("/")
async def root():
    return {
        "message": "Enterprise RAG Platform API",
        "docs": "/docs",
        "status": "running",
    }


@app.get("/health")
async def health():
    return {"status": "ok"}
