# Kế hoạch tạo code frontend cho ứng dụng upload ZIP

## 1. Mục tiêu frontend

Xây dựng frontend bằng React để người dùng có thể upload file `.zip`, theo dõi tiến trình upload, xem danh sách file đã upload và thao tác tải/xóa file nếu backend hỗ trợ.

Frontend cần có giao diện hiện đại, rõ ràng, dễ sử dụng và đủ linh hoạt để mở rộng thêm các chức năng quản trị sau này.

## 2. Công nghệ sử dụng

| Nhóm | Công nghệ | Mục đích |
|---|---|---|
| Framework UI | React | Xây dựng giao diện |
| Build tool | Vite | Khởi tạo/chạy frontend nhanh |
| Routing | react-router-dom | Quản lý route và nested route |
| HTTP client | Axios | Gọi API upload và theo dõi progress |
| State | Redux Toolkit | Quản lý trạng thái upload/file nếu app mở rộng |
| Toast | react-hot-toast | Hiển thị thông báo thành công/lỗi |
| Icons | lucide-react | Icon nhẹ, hiện đại |
| Styling | Vanilla CSS | Chủ động thiết kế giao diện, không phụ thuộc UI framework |

> [!NOTE]
> Giai đoạn đầu có thể chưa cần Redux nếu state còn đơn giản. Tuy nhiên nên thiết kế cấu trúc thư mục sẵn để dễ thêm Redux Toolkit khi cần quản lý nhiều trạng thái upload, user hoặc settings.

## 3. Cấu trúc thư mục frontend đề xuất

```text
frontend/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── app/
│   │   └── store.js
│   ├── router/
│   │   └── index.jsx
│   ├── layouts/
│   │   └── MainLayout.jsx
│   ├── pages/
│   │   ├── UploadPage.jsx
│   │   ├── FilesPage.jsx
│   │   └── SettingsPage.jsx
│   ├── components/
│   │   ├── AppHeader.jsx
│   │   ├── UploadDropzone.jsx
│   │   ├── UploadProgress.jsx
│   │   ├── FileTable.jsx
│   │   ├── EmptyState.jsx
│   │   └── StatusBadge.jsx
│   ├── features/
│   │   └── uploads/
│   │       ├── uploadApi.js
│   │       └── uploadSlice.js
│   ├── hooks/
│   │   └── useUpload.js
│   ├── styles/
│   │   └── index.css
│   └── utils/
│       ├── fileValidation.js
│       └── formatters.js
```

## 4. Route đề xuất

```text
/
└── MainLayout
    ├── /upload hoặc /        UploadPage
    ├── /files                FilesPage
    └── /settings             SettingsPage
```

### Ý nghĩa từng trang

| Route | Trang | Chức năng |
|---|---|---|
| `/` | UploadPage | Trang chính để upload file ZIP |
| `/upload` | UploadPage | Route rõ nghĩa cho upload |
| `/files` | FilesPage | Xem danh sách file đã upload |
| `/settings` | SettingsPage | Hiển thị cấu hình upload cơ bản |

## 5. Thiết kế giao diện

### Phong cách đề xuất

- Dark mode hiện đại.
- Gradient nền nhẹ.
- Card upload dạng glassmorphism.
- Dropzone lớn, dễ nhìn.
- Progress bar mượt.
- Bảng file rõ ràng, có trạng thái và action.
- Responsive tốt cho desktop, tablet và mobile.

### Các vùng UI chính

```text
MainLayout
├── Header / Navigation
├── Hero summary
├── Page content
└── Toast notification
```

## 6. Component cần tạo

### `AppHeader.jsx`

Chứa logo/tên app và menu điều hướng:

- Upload
- Files
- Settings

### `UploadDropzone.jsx`

Chức năng:

- Cho phép click chọn file.
- Cho phép kéo thả file ZIP.
- Kiểm tra nhanh phần mở rộng `.zip`.
- Hiển thị tên file, dung lượng file.
- Gửi file được chọn lên component cha.

### `UploadProgress.jsx`

Chức năng:

- Hiển thị phần trăm upload.
- Hiển thị trạng thái: idle, uploading, success, error.
- Có animation progress bar.

### `FileTable.jsx`

Chức năng:

- Hiển thị danh sách file từ backend.
- Cột đề xuất:
  - Tên file gốc.
  - Dung lượng.
  - Ngày upload.
  - Trạng thái.
  - Action tải/xóa.

### `EmptyState.jsx`

Hiển thị khi chưa có file hoặc không có dữ liệu.

### `StatusBadge.jsx`

Hiển thị trạng thái file/upload bằng badge màu.

## 7. API frontend cần gọi

Backend dự kiến chạy tại:

```text
http://localhost:8000
```

Nên cấu hình qua biến môi trường Vite:

```env
VITE_API_BASE_URL=http://localhost:8000
```

### `uploadApi.js`

Các hàm cần có:

```js
uploadZipFile(file, onProgress)
getUploadedFiles()
downloadUploadedFile(fileId)
deleteUploadedFile(fileId)
```

### Endpoint sử dụng

| Chức năng | Method | Endpoint |
|---|---|---|
| Upload ZIP | POST | `/api/uploads` |
| Danh sách file | GET | `/api/uploads` |
| Download file | GET | `/api/uploads/{file_id}/download` |
| Xóa file | DELETE | `/api/uploads/{file_id}` |

## 8. Validate file trên frontend

Trước khi gửi lên backend, frontend cần kiểm tra:

- File phải tồn tại.
- Đuôi file phải là `.zip`.
- Dung lượng không vượt giới hạn frontend cấu hình.
- Không cho upload khi đang upload file khác nếu chưa hỗ trợ queue.

Ví dụ rule:

```js
const MAX_FILE_SIZE_MB = 5120;
const ALLOWED_EXTENSION = ".zip";
```

> [!IMPORTANT]
> Validate ở frontend chỉ giúp trải nghiệm người dùng tốt hơn. Backend vẫn phải validate lại đầy đủ vì frontend có thể bị bypass.

## 9. State management

### Giai đoạn đầu

Có thể dùng `useState`/custom hook `useUpload` cho:

- selectedFile
- uploadProgress
- uploadStatus
- errorMessage
- uploadedResult

### Khi mở rộng

Dùng Redux Toolkit cho:

- Danh sách file.
- Nhiều upload đồng thời.
- Queue upload.
- User/session.
- Global settings.

## 10. Luồng upload frontend

```mermaid
flowchart TD
    A["Người dùng chọn/kéo file ZIP"] --> B["Frontend validate file"]
    B --> C{"File hợp lệ?"}
    C -- "Không" --> D["Hiển thị lỗi"]
    C -- "Có" --> E["Gửi multipart/form-data bằng Axios"]
    E --> F["Cập nhật onUploadProgress"]
    F --> G{"Upload thành công?"}
    G -- "Có" --> H["Toast thành công + hiển thị kết quả"]
    G -- "Không" --> I["Toast lỗi + cho phép thử lại"]
```

## 11. Các bước triển khai code

### Bước 1: Khởi tạo React Vite

Tạo project React trong thư mục `frontend`.

Lệnh dự kiến chạy trong workspace:

```bash
npm create vite@latest ./frontend -- --template react
```

Hoặc nếu đang đứng trong thư mục `frontend`:

```bash
npm create vite@latest ./ -- --template react
```

### Bước 2: Cài dependencies

```bash
npm install react-router-dom axios react-hot-toast lucide-react
```

Nếu dùng Redux ngay từ đầu:

```bash
npm install @reduxjs/toolkit react-redux
```

### Bước 3: Tạo design system CSS

Tạo `src/styles/index.css` với:

- CSS variables màu sắc.
- Layout container.
- Button styles.
- Card styles.
- Dropzone styles.
- Progress bar styles.
- Table styles.
- Responsive breakpoints.

### Bước 4: Tạo router và layout

Tạo:

- `src/router/index.jsx`
- `src/layouts/MainLayout.jsx`
- `src/App.jsx`

### Bước 5: Tạo API layer

Tạo:

- `src/features/uploads/uploadApi.js`
- cấu hình Axios base URL từ `VITE_API_BASE_URL`.

### Bước 6: Tạo upload flow

Tạo:

- `UploadPage.jsx`
- `UploadDropzone.jsx`
- `UploadProgress.jsx`
- `useUpload.js`
- `fileValidation.js`

### Bước 7: Tạo danh sách file

Tạo:

- `FilesPage.jsx`
- `FileTable.jsx`
- `EmptyState.jsx`
- `formatters.js`

### Bước 8: Tạo settings page đơn giản

Hiển thị:

- API base URL.
- Giới hạn file tối đa.
- Extension cho phép.
- Trạng thái backend nếu cần.

## 12. Biến môi trường frontend

Tạo file `.env.example`:

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_MAX_UPLOAD_SIZE_MB=5120
```

File `.env.local` dùng khi chạy local:

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_MAX_UPLOAD_SIZE_MB=5120
```

## 13. Kiểm thử frontend

### Kiểm thử thủ công

- Mở trang upload.
- Chọn file `.zip` hợp lệ.
- Chọn file không phải `.zip` và kiểm tra lỗi.
- Upload file và xem progress bar.
- Upload thành công và kiểm tra toast.
- Mở trang `/files` để xem danh sách file.
- Thử tải file nếu backend đã có endpoint download.
- Thử xóa file nếu backend đã có endpoint delete.

### Kiểm thử responsive

- Desktop: 1440px.
- Laptop: 1024px.
- Tablet: 768px.
- Mobile: 390px.

## 14. Tiêu chí hoàn thành

- Frontend chạy được bằng `npm run dev`.
- Có route `/`, `/upload`, `/files`, `/settings`.
- Upload file ZIP qua API `/api/uploads`.
- Hiển thị progress upload.
- Validate file sai định dạng trước khi gửi.
- Hiển thị toast thành công/lỗi.
- Giao diện đẹp, rõ ràng, responsive.
- API base URL cấu hình được qua `.env`.

## 15. Ghi chú triển khai

> [!WARNING]
> Không hard-code URL backend trực tiếp trong nhiều component. Nên gom vào `uploadApi.js` hoặc một file config chung.

> [!TIP]
> Nếu backend chưa làm xong API danh sách/tải/xóa file, frontend vẫn có thể mock dữ liệu tạm thời trong `FilesPage.jsx`, sau đó thay bằng API thật.
