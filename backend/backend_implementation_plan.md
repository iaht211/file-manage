# Kế hoạch tạo code backend cho ứng dụng upload ZIP

## 1. Mục tiêu backend

Xây dựng backend bằng FastAPI để nhận file `.zip` từ frontend, validate file, ghi file xuống thư mục lưu trữ cục bộ trong backend và cung cấp API quản lý file đã upload.

Giai đoạn đầu backend sẽ lưu file trực tiếp tại:

```text
backend/uploads
```

Sau này nếu tải tăng cao hoặc cần chạy nhiều server, có thể chuyển sang object storage hoặc file server riêng.

## 2. Công nghệ sử dụng

| Nhóm | Công nghệ | Mục đích |
|---|---|---|
| API Framework | FastAPI | Xây dựng REST API hiệu năng cao |
| ASGI Server | Uvicorn | Chạy app FastAPI local/dev |
| Multipart | python-multipart | Nhận file upload dạng multipart/form-data |
| Validation/Schema | Pydantic | Định nghĩa response model, config |
| Config | pydantic-settings | Đọc biến môi trường từ `.env` |
| Logging | logging hoặc loguru | Ghi log upload/lỗi |
| Rate limit | slowapi | Giới hạn tần suất request nếu cần |
| Production worker | Gunicorn + UvicornWorker | Chạy nhiều worker khi deploy Linux |

> [!NOTE]
> Giai đoạn đầu có thể dùng FastAPI + Uvicorn + python-multipart trước. Các phần rate limit, Gunicorn, Nginx có thể thêm sau khi API cơ bản chạy ổn định.

## 3. Cấu trúc thư mục backend đề xuất

```text
backend/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── api/
│   │   ├── __init__.py
│   │   └── uploads.py
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   └── logging.py
│   ├── schemas/
│   │   ├── __init__.py
│   │   └── upload_schema.py
│   ├── services/
│   │   ├── __init__.py
│   │   └── storage_service.py
│   └── utils/
│       ├── __init__.py
│       └── file_utils.py
├── uploads/
│   └── index.json
├── tests/
│   └── test_uploads.py
├── .env.example
├── requirements.txt
└── README.md
```

## 4. API endpoint cần xây dựng

### 4.1 Upload file ZIP

```http
POST /api/uploads
Content-Type: multipart/form-data
```

Request:

```text
file: binary .zip
```

Response thành công:

```json
{
  "id": "20260624_abcd1234",
  "original_name": "data.zip",
  "stored_name": "20260624_abcd1234.zip",
  "size": 104857600,
  "relative_path": "uploads/2026/06/24/20260624_abcd1234.zip",
  "uploaded_at": "2026-06-24T15:34:00+07:00"
}
```

### 4.2 Danh sách file đã upload

```http
GET /api/uploads
```

Response:

```json
[
  {
    "id": "20260624_abcd1234",
    "original_name": "data.zip",
    "stored_name": "20260624_abcd1234.zip",
    "size": 104857600,
    "relative_path": "uploads/2026/06/24/20260624_abcd1234.zip",
    "uploaded_at": "2026-06-24T15:34:00+07:00"
  }
]
```

### 4.3 Tải file

```http
GET /api/uploads/{file_id}/download
```

Trả về file ZIP bằng `FileResponse`.

### 4.4 Xóa file

```http
DELETE /api/uploads/{file_id}
```

Response:

```json
{
  "message": "File deleted successfully",
  "id": "20260624_abcd1234"
}
```

### 4.5 Health check

```http
GET /api/health
```

Response:

```json
{
  "status": "ok"
}
```

## 5. Chiến lược lưu trữ file

### 5.1 Thư mục lưu trữ giai đoạn đầu

File ZIP được lưu trực tiếp trong thư mục backend:

```text
backend/uploads
```

Biến môi trường:

```env
UPLOAD_DIR=./uploads
```

### 5.2 Lưu theo ngày

Để tránh một thư mục chứa quá nhiều file, lưu theo cấu trúc:

```text
backend/uploads/YYYY/MM/DD/file_id.zip
```

Ví dụ:

```text
backend/uploads/2026/06/24/20260624_f3a91c.zip
```

### 5.3 Metadata giai đoạn đầu

Có thể lưu metadata bằng file JSON:

```text
backend/uploads/index.json
```

Metadata gồm:

- id
- original_name
- stored_name
- size
- relative_path
- uploaded_at
- content_type

> [!WARNING]
> File `index.json` phù hợp cho bản đơn giản/nội bộ. Nếu nhiều upload đồng thời hoặc production thật, nên chuyển metadata sang database như PostgreSQL hoặc SQLite để tránh lỗi race condition khi nhiều request cùng ghi file JSON.

## 6. Quy tắc đặt tên file

Không dùng trực tiếp tên file người dùng làm tên lưu trữ chính.

Quy tắc đề xuất:

```text
YYYYMMDD_uuid8.zip
```

Ví dụ:

```text
20260624_f3a91c2b.zip
```

Lý do:

- Tránh ghi đè file trùng tên.
- Tránh path traversal như `../../abc.zip`.
- Dễ phân loại theo ngày.
- Vẫn lưu `original_name` trong metadata để hiển thị trên frontend.

## 7. Validate và bảo mật upload

Backend bắt buộc validate lại, kể cả frontend đã validate.

### Rule cần có

- Chỉ nhận file có đuôi `.zip`.
- Kiểm tra content type nếu có thể.
- Giới hạn dung lượng tối đa bằng `MAX_UPLOAD_SIZE_MB`.
- Không đọc toàn bộ file vào RAM.
- Không dùng trực tiếp filename người dùng để ghi file.
- Không giải nén ZIP ở giai đoạn đầu.
- Nếu sau này giải nén, phải chống Zip Slip.

### Biến môi trường đề xuất

```env
MAX_UPLOAD_SIZE_MB=5120
ALLOWED_EXTENSIONS=.zip
```

## 8. Ghi file streaming theo chunk

Backend cần ghi file theo từng chunk để tránh tốn RAM.

Pseudo-code:

```python
bytes_written = 0
chunk_size = 1024 * 1024

with open(target_path, "wb") as output:
    while chunk := await file.read(chunk_size):
        bytes_written += len(chunk)

        if bytes_written > max_size_bytes:
            output.close()
            target_path.unlink(missing_ok=True)
            raise HTTPException(status_code=413, detail="File too large")

        output.write(chunk)
```

> [!IMPORTANT]
> Không dùng `content = await file.read()` cho file lớn vì sẽ đọc toàn bộ file vào RAM.

## 9. File cấu hình backend

### `.env.example`

```env
APP_NAME=file-manage-backend
ENV=development
HOST=0.0.0.0
PORT=8000
UPLOAD_DIR=./uploads
MAX_UPLOAD_SIZE_MB=5120
ALLOWED_EXTENSIONS=.zip
CORS_ORIGINS=http://localhost:5173
```

### `requirements.txt`

```text
fastapi
uvicorn[standard]
python-multipart
pydantic-settings
```

Có thể thêm sau:

```text
slowapi
loguru
pytest
httpx
```

## 10. CORS

Frontend Vite thường chạy tại:

```text
http://localhost:5173
```

Backend cần bật CORS cho origin này trong `app/main.py`.

Cấu hình đề xuất:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## 11. Logging

Backend nên log các sự kiện:

- Bắt đầu upload.
- Upload thành công.
- Upload thất bại.
- File vượt dung lượng.
- File sai định dạng.
- Xóa file.
- Download file.

Thông tin log nên có:

- request id nếu có.
- file id.
- original name.
- size.
- client IP nếu cần.
- thời gian xử lý.

## 12. Thiết kế service layer

### `storage_service.py`

Chịu trách nhiệm:

- Tạo thư mục ngày.
- Sinh file id.
- Ghi file streaming.
- Lưu metadata.
- Đọc metadata.
- Tìm file theo id.
- Xóa file.

### `uploads.py`

Chịu trách nhiệm API route:

- Nhận request.
- Gọi service.
- Trả response schema.
- Convert lỗi service thành HTTPException nếu cần.

### `upload_schema.py`

Định nghĩa response model:

```python
class UploadResponse(BaseModel):
    id: str
    original_name: str
    stored_name: str
    size: int
    relative_path: str
    uploaded_at: datetime
```

## 13. Xử lý lỗi đề xuất

| Trường hợp | HTTP status | Message |
|---|---:|---|
| Không có file | 400 | `No file provided` |
| File không phải ZIP | 400 | `Only .zip files are allowed` |
| File quá lớn | 413 | `File too large` |
| Không tìm thấy file | 404 | `File not found` |
| Lỗi ghi disk | 500 | `Could not save file` |
| Disk gần đầy | 507 | `Insufficient storage` |

## 14. Kiểm thử backend

### Test thủ công bằng curl

Upload file:

```bash
curl -X POST "http://localhost:8000/api/uploads" \
  -F "file=@sample.zip"
```

Lấy danh sách file:

```bash
curl "http://localhost:8000/api/uploads"
```

Download file:

```bash
curl -L "http://localhost:8000/api/uploads/{file_id}/download" -o downloaded.zip
```

Xóa file:

```bash
curl -X DELETE "http://localhost:8000/api/uploads/{file_id}"
```

### Test tự động đề xuất

Dùng `pytest` + `httpx`/`TestClient` để kiểm thử:

- Upload file `.zip` hợp lệ.
- Upload file `.txt` bị từ chối.
- Upload file vượt dung lượng bị từ chối.
- List file sau khi upload.
- Download file đã upload.
- Delete file đã upload.

## 15. Các bước triển khai code

### Bước 1: Tạo môi trường Python

```bash
python -m venv .venv
```

Kích hoạt trên Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

### Bước 2: Cài dependencies

```bash
pip install fastapi "uvicorn[standard]" python-multipart pydantic-settings
```

### Bước 3: Tạo file requirements

```bash
pip freeze > requirements.txt
```

### Bước 4: Tạo cấu trúc thư mục

Tạo các thư mục/file theo mục 3.

### Bước 5: Tạo config

Tạo `app/core/config.py` để đọc:

- APP_NAME
- ENV
- UPLOAD_DIR
- MAX_UPLOAD_SIZE_MB
- ALLOWED_EXTENSIONS
- CORS_ORIGINS

### Bước 6: Tạo storage service

Tạo `app/services/storage_service.py` xử lý upload streaming và metadata.

### Bước 7: Tạo API uploads

Tạo `app/api/uploads.py` với các endpoint:

- `POST /api/uploads`
- `GET /api/uploads`
- `GET /api/uploads/{file_id}/download`
- `DELETE /api/uploads/{file_id}`

### Bước 8: Tạo main app

Tạo `app/main.py`:

- FastAPI app.
- CORS middleware.
- Include uploads router.
- Health check route.

### Bước 9: Chạy thử local

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Mở docs:

```text
http://localhost:8000/docs
```

## 16. Tối ưu cho tải nặng sau này

Khi API cơ bản chạy ổn, có thể bổ sung:

- Nginx reverse proxy.
- `client_max_body_size` cho file lớn.
- `proxy_request_buffering off` để hỗ trợ streaming tốt hơn.
- Gunicorn nhiều worker.
- Rate limit upload.
- Disk monitoring.
- Log rotation.
- Database metadata.
- Upload chia chunk/resumable upload.
- Object storage nếu chạy nhiều server.

## 17. Tiêu chí hoàn thành

- Backend chạy được bằng Uvicorn.
- Swagger docs mở được tại `/docs`.
- Upload `.zip` thành công vào `backend/uploads/YYYY/MM/DD`.
- File sai định dạng bị từ chối.
- File quá dung lượng bị từ chối.
- Không đọc toàn bộ file vào RAM.
- Metadata được lưu và list được qua API.
- Download được file đã upload.
- Xóa được file đã upload.
- Frontend có thể gọi API không bị lỗi CORS.

## 18. Ghi chú quan trọng

> [!IMPORTANT]
> Trong giai đoạn đầu, ưu tiên làm đúng upload streaming và lưu file an toàn trong `backend/uploads`. Không nên thêm quá nhiều tính năng phụ trước khi flow upload/list/download/delete chạy ổn định.

> [!TIP]
> Nếu chỉ chạy nội bộ hoặc demo, có thể dùng Uvicorn trực tiếp. Khi deploy production có upload file lớn, nên đặt Nginx phía trước backend.
