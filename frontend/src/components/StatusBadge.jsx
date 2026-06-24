import { CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';

const statusMap = {
  idle: { label: 'Chưa chọn file', icon: Clock },
  ready: { label: 'Sẵn sàng upload', icon: CheckCircle2 },
  uploading: { label: 'Đang upload', icon: Loader2 },
  success: { label: 'Thành công', icon: CheckCircle2 },
  error: { label: 'Có lỗi', icon: XCircle },
};

export const StatusBadge = ({ status = 'idle' }) => {
  const config = statusMap[status] || statusMap.idle;
  const Icon = config.icon;
  return (
    <span className={`status-badge status-${status}`}>
      <Icon size={15} className={status === 'uploading' ? 'spin' : ''} />
      {config.label}
    </span>
  );
};
