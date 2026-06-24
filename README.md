# File Manage - Ứng dụng upload và quản lý file ZIP

File Manage là ứng dụng web cho phép người dùng upload file `.zip` từ trình duyệt lên server. Hệ thống gồm:

- **Frontend**: React + Vite, giao diện upload, progress bar, danh sách file.
- **Backend**: FastAPI, nhận file ZIP, validate, ghi file streaming xuống disk.
- **Storage giai đoạn đầu**: lưu file trực tiếp trong thư mục `backend/uploads`.
- **Docker/Nginx**: có sẵn cấu hình để chạy production/demo bằng Docker Compose.

## 1. Cấu trúc dự án

```text
file manage/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── uploads.py
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   └── logging.py
│   │   ├── schemas/
│   │   │   └── upload_schema.py
│   │   ├── services/
│   │   │   └── storage_service.py
│   │   ├── utils/
│   │   │   └── file_utils.py
│   │   └── main.py
│   ├── uploads/
│   │   └── index.json
│   ├── Dockerfile
│   ├── environment.yml
│   ├── requirements.txt
│   └── README.md
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── features/uploads/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── router/
│   │   ├── styles/
│   │   └── utils/
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.js
│
├── nginx/
│   └── file-manage.conf
├── docker-compose.yml
├── implementation_plan.md
└── README.md
```

## 2. Chức năng chính

- Upload file `.zip` từ giao diện web.
- Validate file ở frontend và backend.
- Hiển thị tiến trình upload.
- Backend ghi file theo chunk, không đọc toàn bộ file vào RAM.
- Lưu file vào thư mục:

```text
backend/uploads/YYYY/MM/DD/file_id.zip
```

- Lưu metadata tạm thời tại:

```text
backend/uploads/index.json
```

- Xem danh sách file đã upload.
- Tải lại file đã upload.
- Xóa file đã upload.

## 3. Yêu cầu cài đặt

Cần có các công cụ sau:

- **Node.js** để chạy frontend.
- **npm** để cài package frontend.
- **Miniconda/Anaconda** để tạo môi trường backend.
- **Docker Desktop** nếu muốn chạy bằng Docker Compose.

Kiểm tra nhanh:

```powershell
node --version
npm --version
conda --version
```

## 4. Chạy hệ thống ở chế độ development

Ở chế độ development, bạn cần mở **2 terminal riêng**:

```text
Terminal 1: Backend FastAPI  -> http://localhost:8000
Terminal 2: Frontend React   -> http://localhost:5173
```

---

## 5. Cài đặt và chạy backend

### 5.1 Vào thư mục backend

```powershell
cd "D:\code\file manage\backend"
```

### 5.2 Tạo môi trường Conda

Nếu chưa tạo môi trường:

```powershell
conda env create -f environment.yml
```

Nếu đã tạo rồi thì bỏ qua bước này.

### 5.3 Kích hoạt môi trường

```powershell
conda activate file-manage-backend
```

Nếu PowerShell báo lỗi activate, chạy:

```powershell
& "C:\Users\nguye\miniconda3\shell\condabin\conda-hook.ps1"
conda activate file-manage-backend
```

Hoặc đóng terminal, mở lại terminal mới rồi chạy lại:

```powershell
conda activate file-manage-backend
```

### 5.4 Cài dependencies backend nếu cần

Nếu môi trường đã tạo từ `environment.yml` thì thường không cần chạy lại. Nếu muốn chắc chắn:

```powershell
python -m pip install -r requirements.txt
```

### 5.5 Chạy backend

```powershell
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend chạy tại:

```text
http://localhost:8000
```

Swagger API docs:

```text
http://localhost:8000/docs
```

Health check:

```text
http://localhost:8000/api/health
```

> **Lưu ý:** Khi chạy backend, hãy giữ terminal mở. Nếu terminal bị đóng hoặc tool dừng process, server cũng sẽ tắt.

## 6. Cài đặt và chạy frontend

Mở terminal thứ hai.

### 6.1 Vào thư mục frontend

```powershell
cd "D:\code\file manage\frontend"
```

### 6.2 Cài dependencies frontend

```powershell
npm install
```

### 6.3 Chạy frontend

```powershell
npm run dev
```

Frontend chạy tại:

```text
http://localhost:5173
```

Mở trình duyệt và truy cập:

```text
http://localhost:5173
```

> **Lưu ý:** `npm run dev` là lệnh chạy lâu dài. Hãy giữ terminal mở trong lúc dùng app.

## 7. Luồng hoạt động

```text
Browser
  ↓
React Frontend: http://localhost:5173
  ↓
FastAPI Backend: http://localhost:8000
  ↓
backend/uploads
```

Khi upload thành công:

- File ZIP được lưu trong `backend/uploads/YYYY/MM/DD/`.
- Metadata được ghi vào `backend/uploads/index.json`.
- Trang `/files` đọc danh sách file từ `GET /api/uploads`.

## 8. API backend chính

| Method | Endpoint | Mục đích |
|---|---|---|
| GET | `/api/health` | Kiểm tra backend đang chạy |
| POST | `/api/uploads` | Upload file ZIP |
| GET | `/api/uploads` | Lấy danh sách file |
| GET | `/api/uploads/{file_id}/download` | Tải file |
| DELETE | `/api/uploads/{file_id}` | Xóa file |

## 9. Cấu hình môi trường

### Backend

File mẫu:

```text
backend/.env.example
```

Nội dung chính:

```env
APP_NAME=file-manage-backend
ENV=development
HOST=0.0.0.0
PORT=8000
UPLOAD_DIR=./uploads
MAX_UPLOAD_SIZE_MB=5120
ALLOWED_EXTENSIONS=.zip
CORS_ORIGINS=http://localhost:5173,http://localhost,http://localhost:80
```

Nếu muốn dùng `.env` thật:

```powershell
cd "D:\code\file manage\backend"
copy .env.example .env
```

### Frontend

File mẫu:

```text
frontend/.env.example
```

Nội dung:

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_MAX_UPLOAD_SIZE_MB=5120
```

Nếu muốn dùng `.env.local`:

```powershell
cd "D:\code\file manage\frontend"
copy .env.example .env.local
```

## 10. Chạy bằng Docker Compose

Nếu đã cài Docker Desktop, có thể chạy toàn bộ hệ thống bằng:

```powershell
cd "D:\code\file manage"
docker compose up --build
```

Sau đó mở:

```text
http://localhost
```

Docker Compose gồm:

- `backend`: FastAPI chạy port nội bộ `8000`.
- `frontend`: React build được serve bằng Nginx.
- Nginx proxy `/api/` sang backend.
- Volume lưu file ZIP:

```text
./backend/uploads:/app/uploads
```

Dừng Docker:

```powershell
docker compose down
```

## 11. Kiểm tra hệ thống

### Kiểm tra backend

```powershell
cd "D:\code\file manage\backend"
conda activate file-manage-backend
python -m compileall app
```

### Kiểm tra frontend build

```powershell
cd "D:\code\file manage\frontend"
npm run build
```

### Test upload bằng giao diện

1. Chạy backend.
2. Chạy frontend.
3. Mở `http://localhost:5173`.
4. Chọn file `.zip`.
5. Bấm upload.
6. Kiểm tra file trong `backend/uploads`.
7. Vào trang `/files` để xem danh sách file.

## 12. Lỗi thường gặp

### `conda activate` báo lỗi `Run 'conda init' before 'conda activate'`

Chạy:

```powershell
conda init
```

Sau đó đóng terminal và mở lại. Nếu vẫn lỗi:

```powershell
& "C:\Users\nguye\miniconda3\shell\condabin\conda-hook.ps1"
conda activate file-manage-backend
```

### Backend hoặc frontend tự tắt trong terminal của tool

`uvicorn` và `npm run dev` là process chạy lâu dài. Nếu chạy trong môi trường tự động hoặc command runner có timeout, nó có thể bị dừng dù app đã start thành công.

Cách tốt nhất là mở terminal riêng và giữ terminal đó mở.

### Upload bị lỗi CORS

Kiểm tra backend `.env` có origin frontend:

```env
CORS_ORIGINS=http://localhost:5173
```

Sau đó restart backend.

### Upload file lớn bị lỗi

Kiểm tra:

- `MAX_UPLOAD_SIZE_MB` ở backend.
- `VITE_MAX_UPLOAD_SIZE_MB` ở frontend.
- Nếu chạy qua Nginx/Docker, kiểm tra `client_max_body_size` trong `nginx/file-manage.conf`.

## 13. Ghi chú triển khai

Giai đoạn hiện tại hệ thống lưu file trực tiếp trong thư mục backend:

```text
backend/uploads
```

Đây là cách đơn giản, phù hợp demo/nội bộ. Nếu sau này cần tải nặng hoặc chạy nhiều server, nên chuyển metadata sang database và file sang object storage hoặc file server riêng.
