# File Manage Backend

FastAPI backend cho ứng dụng upload và quản lý file ZIP.

## Chạy local

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Swagger docs:

```text
http://localhost:8000/docs
```

Health check:

```text
http://localhost:8000/api/health
```

## API chính

| Method | Endpoint | Mục đích |
|---|---|---|
| POST | `/api/uploads` | Upload file ZIP |
| GET | `/api/uploads` | Danh sách file |
| GET | `/api/uploads/{file_id}/download` | Tải file |
| DELETE | `/api/uploads/{file_id}` | Xóa file |

## Lưu trữ

File ZIP được lưu trong:

```text
uploads/YYYY/MM/DD/file_id.zip
```

Metadata tạm thời lưu tại:

```text
uploads/index.json
```
