from __future__ import annotations
import logging
from pathlib import Path

import pandas as pd

logger = logging.getLogger(__name__)


def _row_to_text(row: dict) -> str:
    """Convert a dataframe row dict to natural language text."""
    parts = []
    for k, v in row.items():
        if pd.isna(v) if not isinstance(v, (list, dict)) else False:
            continue
        parts.append(f"{k}: {v}")
    return " | ".join(parts)


def load_excel(filepath: str | Path) -> list[dict]:
    """
    Load an Excel (.xlsx) or CSV file and convert rows to text chunks.
    Returns list of { content, metadata }
    """
    filepath = Path(filepath)
    logger.info(f"Loading Excel/CSV: {filepath}")

    try:
        if filepath.suffix.lower() == ".csv":
            df = pd.read_csv(filepath, dtype=str)
        else:
            df = pd.read_excel(filepath, dtype=str)
    except Exception as e:
        logger.error(f"Failed to read {filepath}: {e}")
        raise

    df.dropna(how="all", inplace=True)
    df.columns = [str(c).strip() for c in df.columns]

    documents = []
    for idx, row in df.iterrows():
        row_dict = {k: v for k, v in row.to_dict().items() if pd.notna(v)}
        if not row_dict:
            continue
        text = _row_to_text(row_dict)
        documents.append({
            "content": text,
            "metadata": {
                "source_file": filepath.name,
                "row_index": int(idx),
                "columns": list(row_dict.keys()),
            },
        })

    logger.info(f"Loaded {len(documents)} rows from {filepath.name}")
    return documents


def load_csv(filepath: str | Path) -> list[dict]:
    """Alias — handles CSV the same way."""
    return load_excel(filepath)
