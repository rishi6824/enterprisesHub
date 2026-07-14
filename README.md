# Enterprise Multi-Source RAG & Business Intelligence Assistant

An advanced full-stack RAG (Retrieval-Augmented Generation) and Business Intelligence platform designed to ingest, process, and query data across multiple business sources—such as websites, PDF/Excel documents, Google Sheets, Power BI reports, and SQL databases. Features an agentic, router-based RAG architecture for context-aware question answering and structured analytics.

---

## 🚀 Quick Start Guide

To run the application locally, you will need to start both the FastAPI backend and the React frontend.

### 1. Prerequisites
- **Python**: Version 3.13+ is recommended.
- **Node.js**: LTS version (v18+ or v20+).
- **Virtual Environment**: Set up or activated.

---

### 2. Backend Setup (FastAPI)

1. **Activate the Virtual Environment**:
   If you have a pre-existing virtualenv at `/home/rushikesh/env`:
   ```bash
   source /home/rushikesh/env/bin/activate
   ```
   *(Or create a new one inside `backend/` using `python -m venv venv && source venv/bin/activate`)*

2. **Navigate to the Backend Directory**:
   ```bash
   cd backend
   ```

3. **Install Python Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Set Up Environment Variables**:
   Copy the example environment file and add your keys (especially `OPENROUTER_API_KEY` for LLM inference):
   ```bash
   cp .env.example .env
   ```
   Edit `.env` to provide your OpenRouter API key and change the default model if needed:
   ```env
   OPENROUTER_API_KEY=your_openrouter_api_key_here
   DEFAULT_MODEL=deepseek/deepseek-chat
   ```

5. **Start the API Server**:
   To avoid shell caching issues and ensure python runs in the virtual environment scope, start Uvicorn using the Python module launcher:
   ```bash
   python -m uvicorn main:app --reload --port 8000
   ```
   *The backend documentation will be available at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).*

---

### 3. Frontend Setup (React + Vite)

1. **Open a New Terminal Window** (keeping the backend terminal running).

2. **Navigate to the Frontend Directory**:
   ```bash
   cd frontend
   ```

3. **Install Node Modules** (if running for the first time):
   ```bash
   npm install
   ```

4. **Start the Vite Dev Server**:
   ```bash
   npm run dev
   ```
   *The frontend will run on [http://localhost:5173](http://localhost:5173) and proxy all `/api/*` requests to the FastAPI backend.*

---

## 🛠️ Architecture Overview

The system is split into two major components:

### Backend (`/backend`)
- **FastAPI**: Core ASGI web framework providing clean, async endpoints for sources, chat routing, and analytics.
- **SQLAlchemy & SQLite**: Handles persistent metadata storage (source configurations, ingestion runs, query history, etc.).
- **ChromaDB**: Native vector database used for indexing and fast semantic search retrieval over chunked source text.
- **Sentence-Transformers**: Embeds chunked text documents into dense vector spaces (`all-MiniLM-L6-v2` by default).
- **OpenRouter**: Integrates with state-of-the-art LLMs (e.g. DeepSeek, Gemini, Claude, GPT) to perform multi-source context synthesis and agent actions.

### Frontend (`/frontend`)
- **React + Vite**: High-performance single-page app environment.
- **Tailwind CSS & Lucide Icons**: Responsive layout with modern, premium styling.
- **Recharts**: Renders visual analytics dashboards showcasing document statistics, token distribution, query counts, and processing speeds.

---

## 📂 Project Directory Structure

```
aidata/
├── backend/
│   ├── api/             # API routes (chat, sources, analytics)
│   ├── db/              # Database models, schemas, and sessions (SQLite/SQLAlchemy)
│   ├── rag/             # Core RAG logic (chunker, embedder, retriever, LLM connectors)
│   ├── uploads/         # Local file storage for ingested files
│   ├── vector_db/       # ChromaDB vector store persistent files
│   ├── main.py          # Application entry point & lifespan events
│   ├── requirements.txt # Python packages list
│   └── .env             # Environment variables
│
├── frontend/
│   ├── src/
│   │   ├── components/  # Shared components (Toast, layout wrappers, charts)
│   │   ├── pages/       # Dashboard, Sources manager, Chat agent, Analytics panel
│   │   └── App.jsx      # Main router and shell layout
│   ├── package.json     # Node script and package list
│   └── vite.config.js   # Vite server and API reverse-proxy setup
```

---

## 💡 Troubleshooting

- **`TypeError: Can't replace canonical symbol for '__firstlineno__'`**:
  Occurs under Python 3.13 when running older SQLAlchemy versions (< 2.0.36). Ensure you are running `sqlalchemy>=2.0.36` (which is defined in `requirements.txt`).
- **`ModuleNotFoundError: No module named 'chromadb'`**:
  Make sure you activated the correct virtualenv before starting Uvicorn, and run Uvicorn as `python -m uvicorn main:app ...` to prevent running global uvicorn cached paths.
- **Vite Proxy Errors (ECONNREFUSED)**:
  Indicates the frontend is up but cannot reach the backend. Verify that your FastAPI server is running on port `8000`.
