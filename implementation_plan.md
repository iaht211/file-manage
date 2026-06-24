# Kế hoạch triển khai ứng dụng web upload file ZIP tải nặng

## 1. Mục tiêu

Xây dựng ứng dụng web cho phép người dùng upload file `.zip` lên server, backend xử lý và lưu trữ file vào thư mục trên máy chủ. Ứng dụng cần đủ tốt để phục vụ tải nặng, dễ mở rộng, có giao diện đơn giản, rõ ràng và dễ sử dụng.

## 2. Phạm vi phiên bản đầu tiên

### Chức năng chính

- Upload file `.zip` từ trình duyệt lên server.
- Kiểm tra định dạng file trước khi upload.
- Hiển thị tiến trình upload.
- Backend nhận file bằng FastAPI.
- Tạm thời lưu file ZIP trực tiếp trong thư mục của backend, ví dụ `backend/uploads`.
- Lưu file vào thư mục cấu hình sẵn trên server.
- Tạo tên file an toàn, tránh ghi đè.
- Trả về kết quả upload cho frontend.
- API liệt kê danh sách file đã upload.
- API tải lại file đã upload nếu cần.
- API xóa file nếu được cấp quyền.

### Chức năng nên có cho tải nặng

- Giới hạn kích thước file upload.
- Upload streaming, không đọc toàn bộ file vào RAM.
- Lưu file theo ngày/tháng để tránh một thư mục quá lớn.
- Cấu hình reverse proxy như Nginx phía trước FastAPI.
- Chạy nhiều worker backend bằng Gunicorn/Uvicorn.
- Rate limit để tránh spam upload.
- Ghi log upload, lỗi và thời gian xử lý.
- Có cơ chế dọn file cũ nếu cần.

## 3. Kiến trúc tổng thể

```mermaid
flowchart LR
    U["User Browser"] --> FE["React Frontend"]
    FE --> API["FastAPI Backend"]
    API --> FS["Server Upload Folder"]
    API --> LOG["Application Logs"]
    RP["Nginx Reverse Proxy"] --> API
```

### Luồng upload

1. Người dùng chọn file `.zip` trên giao diện React.
2. Frontend kiểm tra nhanh phần mở rộng và kích thước file.
3. Frontend gửi `multipart/form-data` đến API FastAPI.
4. Backend kiểm tra MIME type, đuôi file, kích thước và tên file.
5. Backend ghi file theo từng chunk xuống ổ đĩa.
6. Backend trả về thông tin file đã lưu.
7. Frontend hiển thị trạng thái thành công hoặc lỗi.

## 4. Công nghệ đề xuất

## Frontend

> [!IMPORTANT]
> Frontend nên dùng React. Không nên dùng đồng thời VueJS trong cùng một app nếu không có lý do đặc biệt, vì sẽ làm tăng độ phức tạp và chi phí bảo trì.

### Thư viện nên dùng

| Nhóm | Công nghệ | Mục đích |
|---|---|---|
| Framework UI | React | Xây dựng giao diện |
| Build tool | Vite | Khởi tạo và build frontend nhanh |
| Routing | react-router-dom | Điều hướng trang, nested routes |
| State | Redux Toolkit | Quản lý state upload, user, config |
| HTTP client | Axios | Gửi request upload, theo dõi progress |
| Form | React Hook Form | Quản lý form nếu có nhiều input |
| UI feedback | react-hot-toast | Thông báo thành công/lỗi |
| Icons | lucide-react | Icon nhẹ, hiện đại |

### Trang frontend đề xuất

- `/` hoặc `/upload`: Trang upload file.
- `/files`: Danh sách file đã upload.
- `/files/:id`: Chi tiết file nếu cần.
- `/settings`: Cấu hình cơ bản nếu có quyền admin.

### Nested route mẫu

```text
App
└── MainLayout
    ├── UploadPage
    ├── FilesPage
    └── SettingsPage
```

## Backend

### Công nghệ nên dùng

| Nhóm | Công nghệ | Mục đích |
|---|---|---|
| API Framework | FastAPI | Xây dựng REST API hiệu năng cao |
| ASGI Server | Uvicorn | Chạy FastAPI |
| Process Manager | Gunicorn | Chạy nhiều worker production |
| Validation | Pydantic | Validate request/response/config |
| Upload | python-multipart | Hỗ trợ multipart upload |
| Logging | logging/loguru | Ghi log hệ thống |
| Config | pydantic-settings | Quản lý biến môi trường |
| Rate limit | slowapi | Chống spam request |

## 5. Thiết kế API đề xuất

### Upload file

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
  "path": "uploads/2026/06/24/20260624_abcd1234.zip",
  "uploaded_at": "2026-06-24T15:06:00+07:00"
}
```

### Danh sách file

```http
GET /api/uploads
```

### Tải file

```http
GET /api/uploads/{file_id}/download
```

### Xóa file

```http
DELETE /api/uploads/{file_id}
```

## 6. Cấu trúc thư mục dự án đề xuất

```text
file-manage/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   └── store.js
│   │   ├── components/
│   │   │   ├── UploadDropzone.jsx
│   │   │   ├── UploadProgress.jsx
│   │   │   └── FileTable.jsx
│   │   ├── features/
│   │   │   └── uploads/
│   │   │       ├── uploadApi.js
│   │   │       └── uploadSlice.js
│   │   ├── layouts/
│   │   │   └── MainLayout.jsx
│   │   ├── pages/
│   │   │   ├── UploadPage.jsx
│   │   │   └── FilesPage.jsx
│   │   ├── router/
│   │   │   └── index.jsx
│   │   ├── styles/
│   │   │   └── index.css
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── uploads.py
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   └── logging.py
│   │   ├── services/
│   │   │   └── storage_service.py
│   │   ├── schemas/
│   │   │   └── upload_schema.py
│   │   └── main.py
│   ├── uploads/
│   ├── requirements.txt
│   └── .env.example
│
├── nginx/
│   └── file-manage.conf
├── docker-compose.yml
└── README.md
```

## 7. Chiến lược lưu trữ file

> [!IMPORTANT]
> Giai đoạn đầu sẽ lưu file ZIP trực tiếp trong thư mục của backend, mặc định là `backend/uploads`. Đây là phương án tạm thời để triển khai nhanh, đơn giản và dễ kiểm soát. Khi tải tăng cao hoặc cần mở rộng nhiều server, có thể chuyển sang object storage hoặc file server riêng.

### Lưu thư mục theo ngày

```text
backend/uploads/YYYY/MM/DD/file_id.zip
```

Ví dụ:

```text
backend/uploads/2026/06/24/20260624_f3a91c.zip
```

### Quy tắc tên file

- Không dùng trực tiếp tên file người dùng làm tên lưu trữ chính.
- Sinh `file_id` bằng UUID hoặc timestamp + random token.
- Lưu `original_name` để hiển thị lại trên frontend.
- Chỉ cho phép `.zip`.
- Có thể lưu metadata vào JSON hoặc database.

### Giai đoạn đầu

Có thể lưu metadata bằng file JSON:

```text
backend/uploads/index.json
```

### Khi mở rộng

Nên dùng database:

- PostgreSQL nếu cần production ổn định.
- SQLite nếu triển khai nhỏ, nội bộ.

## 8. Thiết kế chịu tải nặng

## Backend

### Không đọc toàn bộ file vào RAM

Backend cần ghi file theo chunk:

```python
while chunk := await file.read(1024 * 1024):
    output.write(chunk)
```

### Worker production

Chạy FastAPI bằng Gunicorn + Uvicorn worker:

```bash
gunicorn app.main:app -k uvicorn.workers.UvicornWorker -w 4 -b 0.0.0.0:8000
```

Số worker có thể tính gần đúng:

```text
workers = CPU cores * 2 + 1
```

### Reverse proxy Nginx

Nginx nên cấu hình:

```nginx
client_max_body_size 5G;
proxy_request_buffering off;
proxy_read_timeout 3600s;
proxy_send_timeout 3600s;
```

### Rate limiting

Giới hạn theo IP:

```text
Ví dụ: 20 upload / giờ / IP
```

### Timeout

File lớn cần timeout dài hơn mặc định.

### Disk monitoring

Cần theo dõi dung lượng ổ đĩa. Nếu disk gần đầy, API nên từ chối upload mới.

## Frontend

### Upload progress

Axios hỗ trợ `onUploadProgress` để hiển thị phần trăm upload.

### Retry

Với upload lớn, nên có cơ chế retry. Nếu cần mạnh hơn, có thể phát triển upload chia chunk.

### Upload chia chunk trong giai đoạn sau

Nếu file rất lớn hoặc mạng không ổn định, nên thiết kế thêm:

- `POST /api/uploads/init`
- `PUT /api/uploads/{id}/chunks/{chunk_index}`
- `POST /api/uploads/{id}/complete`

Phiên bản đầu tiên có thể chưa cần chunk upload nếu chỉ upload file ZIP vừa/lớn trong mạng ổn định.

## 9. Bảo mật

### Kiểm tra file

- Chỉ cho phép `.zip`.
- Kiểm tra MIME type.
- Có giới hạn kích thước tối đa.
- Không giải nén file nếu chưa có sandbox hoặc antivirus.
- Chặn tên file nguy hiểm như `../abc.zip`.

### Nếu cần giải nén về sau

Cần chống Zip Slip:

```text
Không cho entry trong zip ghi ra ngoài thư mục đích.
```

### Xác thực

Tùy nhu cầu, có thể thêm:

- JWT login.
- API key nội bộ.
- Basic auth nếu triển khai nội bộ đơn giản.

## 10. Cấu hình môi trường

File `.env` backend đề xuất:

```env
APP_NAME=file-manage
ENV=production
# Giai đoạn đầu lưu file ZIP ngay trong thư mục backend/uploads
UPLOAD_DIR=./uploads
MAX_UPLOAD_SIZE_MB=5120
ALLOWED_EXTENSIONS=.zip
CORS_ORIGINS=http://localhost:5173,https://your-domain.com
RATE_LIMIT_UPLOAD=20/hour
```

## 11. Lộ trình thực hiện

### Giai đoạn 1: Khởi tạo dự án

- Tạo `frontend` bằng Vite React.
- Cài React Router DOM, Redux Toolkit, Axios.
- Tạo `backend` bằng FastAPI.
- Cài python-multipart, pydantic-settings, uvicorn.

### Giai đoạn 2: Backend upload cơ bản

- Tạo FastAPI app.
- Tạo endpoint `POST /api/uploads`.
- Validate file `.zip`.
- Ghi file theo chunk vào thư mục.
- Trả response JSON.

### Giai đoạn 3: Frontend upload

- Tạo layout đơn giản.
- Tạo dropzone/chọn file.
- Gửi file qua Axios.
- Hiển thị tiến trình upload.
- Hiển thị kết quả upload.

### Giai đoạn 4: Quản lý file

- API danh sách file.
- API tải file.
- API xóa file.
- Trang danh sách file trên frontend.

### Giai đoạn 5: Tối ưu tải nặng

- Thêm giới hạn kích thước file.
- Thêm rate limit.
- Thêm logging.
- Cấu hình Nginx.
- Chạy nhiều worker production.
- Theo dõi dung lượng disk.

### Giai đoạn 6: Đóng gói triển khai

- Thêm Dockerfile frontend/backend nếu cần.
- Thêm docker-compose.
- Thêm Nginx config.
- Viết README hướng dẫn chạy local và production.

## 12. Kiểm thử đề xuất

### Kiểm thử backend

- Upload file `.zip` hợp lệ.
- Upload file không phải `.zip`.
- Upload file vượt dung lượng tối đa.
- Upload nhiều file đồng thời.
- Kiểm tra file có được lưu đúng thư mục không.
- Kiểm tra tên file không bị path traversal.

### Kiểm thử frontend

- Chọn file đúng định dạng.
- Chọn file sai định dạng.
- Hiển thị progress upload.
- Hiển thị lỗi từ server.
- Reload trang danh sách file sau upload.

### Kiểm thử tải

Công cụ đề xuất:

- ApacheBench.
- k6.
- Locust.

Kịch bản:

```text
10, 50, 100 người upload đồng thời
file test: 100MB, 500MB, 1GB
```

## 13. Rủi ro và hướng xử lý

| Rủi ro | Ảnh hưởng | Hướng xử lý |
|---|---|---|
| File quá lớn làm đầy ổ đĩa | Server lỗi | Giới hạn dung lượng, monitor disk |
| Upload đồng thời cao | Nghẽn CPU/I/O | Nhiều worker, Nginx, giới hạn request |
| Đọc file vào RAM | Out of memory | Streaming chunk write |
| Tên file độc hại | Ghi sai đường dẫn | Sanitize filename, UUID |
| Mạng chập chờn | Upload thất bại | Retry hoặc chunk upload giai đoạn sau |
| Zip độc hại | Nguy cơ bảo mật | Không giải nén trực tiếp, scan nếu cần |

## 14. Đề xuất cấu hình production tối thiểu

### Server nhỏ/nội bộ

- CPU: 2 cores.
- RAM: 4GB.
- Disk: tùy dung lượng file, nên SSD.
- Backend workers: 3-5.
- Nginx reverse proxy.

### Server tải nặng hơn

- CPU: 4-8 cores.
- RAM: 8-16GB.
- Disk SSD/NVMe hoặc object storage.
- Backend workers: 9-17.
- Monitor disk, CPU, memory.
- Có log rotation.

## 15. Khuyến nghị quan trọng

> [!IMPORTANT]
> Với mục tiêu upload file ZIP tải nặng, phần quan trọng nhất là backend phải streaming file xuống disk, không đọc toàn bộ file vào bộ nhớ.

> [!WARNING]
> Không nên dùng cùng lúc React và VueJS trong một frontend nếu chỉ xây một ứng dụng upload file. Nên chọn React làm chính, vì yêu cầu đã nêu frontend sử dụng React.

> [!TIP]
> Nếu trong tương lai cần upload file rất lớn qua mạng không ổn định, nên nâng cấp sang chunk upload để có resume/retry tốt hơn.

## 16. Kết luận

Ứng dụng nên triển khai theo mô hình React frontend + FastAPI backend + thư mục lưu trữ cục bộ trong backend. Phiên bản đầu tiên sẽ tạm thời lưu file ZIP tại `backend/uploads`, tập trung vào upload ZIP an toàn, ghi file streaming, quản lý file cơ bản và giao diện đơn giản. Sau đó tối ưu dần bằng Nginx, nhiều worker, rate limit, logging, monitoring và có thể chuyển sang object storage/file server riêng hoặc chunk upload nếu nhu cầu tải nặng tăng cao.
