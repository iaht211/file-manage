import { useRef, useState } from 'react';
import { FileArchive, UploadCloud, X } from 'lucide-react';
import { formatBytes } from '../utils/formatters';

export const UploadDropzone = ({ selectedFile, disabled, onSelect, onClear }) => {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files) => {
    const file = files?.[0];
    if (file) onSelect(file);
  };

  return (
    <section
      className={`dropzone ${isDragging ? 'is-dragging' : ''}`}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        handleFiles(event.dataTransfer.files);
      }}
    >
      <input
        ref={inputRef}
        id="zip-file-input"
        type="file"
        accept=".zip,application/zip,application/x-zip-compressed"
        disabled={disabled}
        onChange={(event) => handleFiles(event.target.files)}
      />

      <div className="dropzone-icon"><UploadCloud size={42} /></div>
      <h2>Kéo thả file ZIP vào đây</h2>
      <p>Hoặc chọn file từ máy tính để upload lên FastAPI backend.</p>

      <button className="primary-button" type="button" disabled={disabled} onClick={() => inputRef.current?.click()}>
        Chọn file ZIP
      </button>

      {selectedFile && (
        <div className="selected-file">
          <FileArchive size={22} />
          <div>
            <strong>{selectedFile.name}</strong>
            <span>{formatBytes(selectedFile.size)}</span>
          </div>
          <button className="icon-button" type="button" onClick={onClear} aria-label="Bỏ chọn file">
            <X size={18} />
          </button>
        </div>
      )}
    </section>
  );
};
