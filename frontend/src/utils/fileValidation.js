export const MAX_UPLOAD_SIZE_MB = Number(import.meta.env.VITE_MAX_UPLOAD_SIZE_MB || 5120);
export const ALLOWED_EXTENSION = '.zip';

export const validateZipFile = (file) => {
  if (!file) {
    return 'Vui lòng chọn một file ZIP.';
  }

  if (!file.name.toLowerCase().endsWith(ALLOWED_EXTENSION)) {
    return 'Chỉ hỗ trợ upload file có định dạng .zip.';
  }

  const maxBytes = MAX_UPLOAD_SIZE_MB * 1024 * 1024;
  if (file.size > maxBytes) {
    return `File vượt quá giới hạn ${MAX_UPLOAD_SIZE_MB}MB.`;
  }

  return null;
};
