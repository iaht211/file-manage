import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { RefreshCcw } from 'lucide-react';
import { FileTable } from '../components/FileTable';
import { deleteUploadedFile, getUploadedFiles } from '../features/uploads/uploadApi';

export const FilesPage = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFiles = async () => {
    try {
      setLoading(true);
      const data = await getUploadedFiles();
      setFiles(data.files || []);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Không tải được danh sách file.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (fileId) => {
    const confirmed = window.confirm('Bạn có chắc muốn xóa file này?');
    if (!confirmed) return;

    try {
      await deleteUploadedFile(fileId);
      toast.success('Đã xóa file.');
      await loadFiles();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Xóa file thất bại.');
    }
  };

  useEffect(() => {
    loadFiles();
  }, []);

  return (
    <section className="content-card">
      <div className="section-head">
        <div>
          <p className="eyebrow">Uploaded files</p>
          <h1>Danh sách file ZIP</h1>
          <p>Đọc dữ liệu từ endpoint <code>GET /api/uploads</code> của backend.</p>
        </div>
        <button className="secondary-button" type="button" onClick={loadFiles}>
          <RefreshCcw size={16} /> Tải lại
        </button>
      </div>

      <FileTable files={files} loading={loading} onDelete={handleDelete} />
    </section>
  );
};
