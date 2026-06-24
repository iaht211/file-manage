import { ShieldCheck, Sparkles, Upload } from 'lucide-react';
import { UploadDropzone } from '../components/UploadDropzone';
import { UploadProgress } from '../components/UploadProgress';
import { useUpload } from '../hooks/useUpload';
import { formatBytes, formatDateTime } from '../utils/formatters';

export const UploadPage = () => {
  const uploadState = useUpload();
  const isUploading = uploadState.status === 'uploading';

  return (
    <div className="page-grid">
      <section className="hero-card">
        <p className="eyebrow"><Sparkles size={16} /> ZIP Upload System</p>
        <h1>Upload file ZIP an toàn, nhanh và có theo dõi tiến trình</h1>
        <p>
          Frontend gửi file bằng multipart/form-data tới FastAPI backend. Backend sẽ ghi file theo chunk vào thư mục uploads.
        </p>
        <div className="hero-pills">
          <span><ShieldCheck size={16} /> Chỉ nhận .zip</span>
          <span><Upload size={16} /> Progress realtime</span>
        </div>
      </section>

      <div className="content-card upload-card">
        <UploadDropzone
          selectedFile={uploadState.selectedFile}
          disabled={isUploading}
          onSelect={uploadState.selectFile}
          onClear={uploadState.reset}
        />

        <UploadProgress progress={uploadState.progress} status={uploadState.status} error={uploadState.error} />

        <div className="button-row">
          <button
            id="upload-submit-button"
            className="primary-button wide"
            type="button"
            disabled={!uploadState.selectedFile || isUploading}
            onClick={uploadState.upload}
          >
            {isUploading ? 'Đang upload...' : 'Upload lên backend'}
          </button>
          <button className="secondary-button" type="button" disabled={isUploading} onClick={uploadState.reset}>
            Làm mới
          </button>
        </div>

        {uploadState.result && (
          <div className="result-panel">
            <h3>Upload thành công</h3>
            <dl>
              <div><dt>File ID</dt><dd>{uploadState.result.id}</dd></div>
              <div><dt>Tên gốc</dt><dd>{uploadState.result.original_name}</dd></div>
              <div><dt>Dung lượng</dt><dd>{formatBytes(uploadState.result.size)}</dd></div>
              <div><dt>Thời gian</dt><dd>{formatDateTime(uploadState.result.uploaded_at)}</dd></div>
            </dl>
          </div>
        )}
      </div>
    </div>
  );
};
