import { StatusBadge } from './StatusBadge';

export const UploadProgress = ({ progress, status, error }) => {
  return (
    <section className="progress-card" aria-live="polite">
      <div className="progress-head">
        <span>Tiến trình upload</span>
        <StatusBadge status={status} />
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>
      <div className="progress-meta">
        <strong>{progress}%</strong>
        {error ? <span className="error-text">{error}</span> : <span>Streaming tới FastAPI backend</span>}
      </div>
    </section>
  );
};
