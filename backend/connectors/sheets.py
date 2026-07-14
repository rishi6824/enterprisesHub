"""
Google Sheets connector stub.

To enable this connector:
1. Create a Google Cloud project
2. Enable the Google Sheets API
3. Create a Service Account and download the JSON credentials
4. Share the target spreadsheet with the service account email
5. pip install gspread google-auth
6. Set GOOGLE_CREDENTIALS_PATH in .env
"""
from __future__ import annotations
import logging

logger = logging.getLogger(__name__)


def load_sheet(spreadsheet_id: str, credentials_path: str = None) -> list[dict]:
    """
    Load data from a Google Sheet.
    Returns list of { content, metadata }
    """
    try:
        import gspread
        from google.oauth2.service_account import Credentials
    except ImportError:
        raise ImportError(
            "Google Sheets connector requires: pip install gspread google-auth"
        )

    if not credentials_path:
        raise ValueError("GOOGLE_CREDENTIALS_PATH must be set in .env")

    scopes = [
        "https://www.googleapis.com/auth/spreadsheets.readonly",
        "https://www.googleapis.com/auth/drive.readonly",
    ]
    creds = Credentials.from_service_account_file(credentials_path, scopes=scopes)
    client = gspread.authorize(creds)
    sheet = client.open_by_key(spreadsheet_id)

    documents = []
    for worksheet in sheet.worksheets():
        rows = worksheet.get_all_records()
        for idx, row in enumerate(rows):
            if not any(row.values()):
                continue
            text = " | ".join(f"{k}: {v}" for k, v in row.items() if v)
            documents.append({
                "content": text,
                "metadata": {
                    "sheet_title": worksheet.title,
                    "row_index": idx,
                    "spreadsheet_id": spreadsheet_id,
                },
            })

    logger.info(f"Loaded {len(documents)} rows from Google Sheet {spreadsheet_id}")
    return documents
