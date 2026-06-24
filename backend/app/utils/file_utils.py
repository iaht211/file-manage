from pathlib import Path
from uuid import uuid4
from datetime import datetime, timezone


def safe_extension(filename: str) -> str:
    return Path(filename).suffix.lower()


def is_allowed_extension(filename: str, allowed_extensions: list[str]) -> bool:
    return safe_extension(filename) in {ext.lower() for ext in allowed_extensions}


def generate_file_id(now: datetime | None = None) -> str:
    current = now or datetime.now(timezone.utc)
    return f"{current:%Y%m%d}_{uuid4().hex[:8]}"


def stored_zip_name(file_id: str) -> str:
    return f"{file_id}.zip"
