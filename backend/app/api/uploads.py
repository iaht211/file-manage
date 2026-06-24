from fastapi import APIRouter, Depends, UploadFile
from fastapi.responses import FileResponse

from app.core.config import Settings, get_settings
from app.schemas.upload_schema import DeleteUploadResponse, UploadListResponse, UploadResponse
from app.services.storage_service import StorageService

router = APIRouter(prefix="/uploads", tags=["uploads"])


def get_storage_service(settings: Settings = Depends(get_settings)) -> StorageService:
    return StorageService(settings)


@router.post("", response_model=UploadResponse, status_code=201)
async def upload_zip_file(
    file: UploadFile,
    storage: StorageService = Depends(get_storage_service),
) -> UploadResponse:
    return await storage.save_upload(file)


@router.get("", response_model=UploadListResponse)
def list_uploaded_files(storage: StorageService = Depends(get_storage_service)) -> UploadListResponse:
    files = storage.list_uploads()
    return UploadListResponse(files=files, total=len(files))


@router.get("/{file_id}/download")
def download_uploaded_file(
    file_id: str,
    storage: StorageService = Depends(get_storage_service),
) -> FileResponse:
    metadata = storage.get_upload(file_id)
    path = storage.get_file_path(file_id)
    return FileResponse(
        path=path,
        media_type="application/zip",
        filename=metadata.original_name,
    )


@router.delete("/{file_id}", response_model=DeleteUploadResponse)
def delete_uploaded_file(
    file_id: str,
    storage: StorageService = Depends(get_storage_service),
) -> DeleteUploadResponse:
    storage.delete_upload(file_id)
    return DeleteUploadResponse(message="File deleted successfully", id=file_id)
