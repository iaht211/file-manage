import { Download, Trash2 } from 'lucide-react';
import { getDownloadUrl } from '../features/uploads/uploadApi';
import { formatBytes, formatDateTime } from '../utils/formatters';
import { EmptyState } from './EmptyState';

export const FileTable = ({ files, loading, onDelete }) => {
  if (loading) {
    return <div className="table-state">Đang tải danh sách file...</div>;
  }

  if (!files.length) {
    return (
      <EmptyState
        title="Chưa có file ZIP"
        description="Sau khi upload thành công, file sẽ xuất hiện trong danh sách này."
      />
    );
  }

  return (
    <div className="table-wrap">
      <table className="file-table">
        <thead>
          <tr>
            <th>Tên file</th>
            <th>Dung lượng</th>
            <th>Ngày upload</th>
            <th>File ID</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {files.map((file) => (
            <tr key={file.id}>
              <td><strong>{file.original_name}</strong><span>{file.stored_name}</span></td>
              <td>{formatBytes(file.size)}</td>
              <td>{formatDateTime(file.uploaded_at)}</td>
              <td><code>{file.id}</code></td>
              <td className="actions-cell">
                <a className="ghost-button" href={getDownloadUrl(file.id)} download>
                  <Download size={16} /> Tải
                </a>
                <button className="danger-button" type="button" onClick={() => onDelete(file.id)}>
                  <Trash2 size={16} /> Xóa
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
