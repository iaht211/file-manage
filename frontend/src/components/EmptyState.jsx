import { Inbox } from 'lucide-react';

export const EmptyState = ({ title = 'Chưa có dữ liệu', description = 'Dữ liệu sẽ xuất hiện tại đây.' }) => {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Inbox size={34} /></div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
};
