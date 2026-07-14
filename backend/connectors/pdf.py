from __future__ import annotations
import logging
from pathlib import Path

from pypdf import PdfReader

logger = logging.getLogger(__name__)


def load_pdf(filepath: str | Path) -> list[dict]:
    """
    Extract text from a PDF file page by page.
    Returns list of { content, metadata }
    """
    filepath = Path(filepath)
    logger.info(f"Loading PDF: {filepath}")

    try:
        reader = PdfReader(str(filepath))
    except Exception as e:
        logger.error(f"Failed to read PDF {filepath}: {e}")
        raise

    documents = []
    for page_num, page in enumerate(reader.pages, start=1):
        text = page.extract_text() or ""
        text = text.strip()
        if len(text) < 50:
            continue
        documents.append({
            "content": text,
            "metadata": {
                "source_file": filepath.name,
                "page_number": page_num,
                "total_pages": len(reader.pages),
            },
        })

    logger.info(f"Extracted {len(documents)} pages from {filepath.name}")
    return documents
