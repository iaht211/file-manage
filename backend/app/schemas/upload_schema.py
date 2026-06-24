from datetime import datetime

from pydantic import BaseModel, ConfigDict


class UploadFileMetadata(BaseModel):
    id: str
    original_name: str
    stored_name: str
    size: int
    relative_path: str
    uploaded_at: datetime
    content_type: str | None = None

    model_config = ConfigDict(from_attributes=True)


class UploadResponse(UploadFileMetadata):
    pass


class UploadListResponse(BaseModel):
    files: list[UploadFileMetadata]
    total: int


class DeleteUploadResponse(BaseModel):
    message: str
    id: str


class HealthResponse(BaseModel):
    status: str
