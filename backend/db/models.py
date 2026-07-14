from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import DeclarativeBase, relationship
from sqlalchemy import (
    Column, String, Integer, Float, DateTime, Text, Boolean, ForeignKey
)
from sqlalchemy.ext.asyncio import async_sessionmaker
from datetime import datetime
import uuid

from config import settings

engine = create_async_engine(settings.database_url, echo=False)
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


class Source(Base):
    __tablename__ = "sources"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    source_type = Column(String, nullable=False)   # website | excel | pdf | sheets | sql
    url_or_path = Column(Text, nullable=True)
    status = Column(String, default="pending")      # pending | indexing | ready | error
    page_count = Column(Integer, default=0)
    chunk_count = Column(Integer, default=0)
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    chats = relationship("ChatMessage", back_populates="source", cascade="all, delete")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String, nullable=False, index=True)
    role = Column(String, nullable=False)           # user | assistant
    content = Column(Text, nullable=False)
    source_id = Column(String, ForeignKey("sources.id"), nullable=True)
    sources_used = Column(Text, nullable=True)      # JSON list of source IDs
    created_at = Column(DateTime, default=datetime.utcnow)

    source = relationship("Source", back_populates="chats")


class QueryLog(Base):
    __tablename__ = "query_logs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    question = Column(Text, nullable=False)
    answer_length = Column(Integer, default=0)
    sources_queried = Column(Text, nullable=True)   # JSON
    model_used = Column(String, nullable=True)
    latency_ms = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def get_db():
    async with AsyncSessionLocal() as session:
        yield session
