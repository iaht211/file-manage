import json
import logging
from datetime import datetime, timezone
from pathlib import Path
from tempfile import NamedTemporaryFile

from fastapi import HTTPException, UploadFile, status

from app.core.config import Settings
from app.schemas.upload_schema import UploadFileMetadata
from app.utils.file_utils import generate_file_id, is_allowed_extension, stored_zip_name

logger = logging.getLogger(__name__)


class StorageService:
    """Store uploaded ZIP files on local disk under backend/uploads."""

    chunk_size = 1024 * 1024

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.upload_dir = settings.upload_dir.resolve()
        self.index_path = self.upload_dir / "index.json"
        self.upload_dir.mkdir(parents=True, exist_ok=True)
        self._ensure_index_file()

    def _ensure_index_file(self) -> None:
        if not self.index_path.exists():
            self.index_path.write_text("[]", encoding="utf-8")

    def _load_metadata(self) -> list[dict]:
        self._ensure_index_file()
        try:
            return json.loads(self.index_path.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            logger.exception("Upload metadata index is corrupted")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Upload metadata index is corrupted",
            )

    def _save_metadata(self, records: list[dict]) -> None:
        self.upload_dir.mkdir(parents=True, exist_ok=True)
        with NamedTemporaryFile("w", encoding="utf-8", dir=self.upload_dir, delete=False) as tmp:
            json.dump(records, tmp, ensure_ascii=False, indent=2)
            temp_path = Path(tmp.name)
        temp_path.replace(self.index_path)

    def _target_dir_for_date(self, uploaded_at: datetime) -> Path:
        return self.upload_dir / f"{uploaded_at:%Y}" / f"{uploaded_at:%m}" / f"{uploaded_at:%d}"

    def _relative_path(self, path: Path) -> str:
        return path.relative_to(self.upload_dir.parent).as_posix()

    async def save_upload(self, file: UploadFile) -> UploadFileMetadata:
        if not file.filename:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No file provided")

        if not is_allowed_extension(file.filename, self.settings.allowed_extensions):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only .zip files are allowed",
            )

        uploaded_at = datetime.now(timezone.utc)
        file_id = generate_file_id(uploaded_at)
        stored_name = stored_zip_name(file_id)
        target_dir = self._target_dir_for_date(uploaded_at)
        target_dir.mkdir(parents=True, exist_ok=True)
        target_path = target_dir / stored_name

        bytes_written = 0
        logger.info("Starting upload: id=%s original_name=%s", file_id, file.filename)

        try:
            with target_path.open("wb") as output:
                while chunk := await file.read(self.chunk_size):
                    bytes_written += len(chunk)
                    if bytes_written > self.settings.max_upload_size_bytes:
                        output.close()
                        target_path.unlink(missing_ok=True)
                        raise HTTPException(
                            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                            detail="File too large",
                        )
                    output.write(chunk)
        except HTTPException:
            raise
        except OSError as exc:
            logger.exception("Could not save file: id=%s", file_id)
            target_path.unlink(missing_ok=True)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Could not save file",
            ) from exc
        finally:
            await file.close()

        metadata = UploadFileMetadata(
            id=file_id,
            original_name=Path(file.filename).name,
            stored_name=stored_name,
            size=bytes_written,
            relative_path=self._relative_path(target_path),
            uploaded_at=uploaded_at,
            content_type=file.content_type,
        )

        records = self._load_metadata()
        records.append(metadata.model_dump(mode="json"))
        self._save_metadata(records)

        logger.info("Upload completed: id=%s size=%s", file_id, bytes_written)
        return metadata

    def list_uploads(self) -> list[UploadFileMetadata]:
        records = self._load_metadata()
        return [UploadFileMetadata.model_validate(record) for record in records]

    def get_upload(self, file_id: str) -> UploadFileMetadata:
        for metadata in self.list_uploads():
            if metadata.id == file_id:
                return metadata
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")

    def get_file_path(self, file_id: str) -> Path:
        metadata = self.get_upload(file_id)
        path = (self.upload_dir.parent / metadata.relative_path).resolve()

        if not path.is_file() or self.upload_dir not in path.parents:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")

        return path

    def delete_upload(self, file_id: str) -> None:
        records = self._load_metadata()
        target_record = next((record for record in records if record.get("id") == file_id), None)

        if target_record is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")

        path = (self.upload_dir.parent / target_record["relative_path"]).resolve()
        if path.exists() and self.upload_dir in path.parents:
            path.unlink()

        records = [record for record in records if record.get("id") != file_id]
        self._save_metadata(records)
        logger.info("Upload deleted: id=%s", file_id)
