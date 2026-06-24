import { Server, Settings as SettingsIcon } from 'lucide-react';
import { getApiBaseUrl } from '../features/uploads/uploadApi';
import { MAX_UPLOAD_SIZE_MB } from '../utils/fileValidation';

export const SettingsPage = () => {
  return (
    <section className="content-card settings-card">
      <div className="section-head">
        <div>
          <p className="eyebrow"><SettingsIcon size={16} /> Settings</p>
          <h1>Cấu hình frontend</h1>
          <p>Các thông số frontend đang dùng để kết nối với backend FastAPI.</p>
        </div>
      </div>

      <div className="settings-grid">
        <div className="setting-item">
          <Server size={22} />
          <div>
            <span>Backend API</span>
            <strong>{getApiBaseUrl()}</strong>
          </div>
        </div>
        <div className="setting-item">
          <span className="setting-dot" />
          <div>
            <span>Giới hạn upload frontend</span>
            <strong>{MAX_UPLOAD_SIZE_MB} MB</strong>
          </div>
        </div>
        <div className="setting-item">
          <span className="setting-dot" />
          <div>
            <span>Định dạng cho phép</span>
            <strong>.zip</strong>
          </div>
        </div>
      </div>
    </section>
  );
};
