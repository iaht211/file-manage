import { useState } from 'react';
import toast from 'react-hot-toast';
import { uploadZipFile } from '../features/uploads/uploadApi';
import { validateZipFile } from '../utils/fileValidation';

export const useUpload = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const selectFile = (file) => {
    const validationError = validateZipFile(file);
    if (validationError) {
      setSelectedFile(null);
      setError(validationError);
      setStatus('error');
      toast.error(validationError);
      return false;
    }

    setSelectedFile(file);
    setProgress(0);
    setStatus('ready');
    setResult(null);
    setError('');
    return true;
  };

  const upload = async () => {
    const validationError = validateZipFile(selectedFile);
    if (validationError) {
      setError(validationError);
      setStatus('error');
      toast.error(validationError);
      return null;
    }

    try {
      setStatus('uploading');
      setProgress(0);
      setError('');
      const data = await uploadZipFile(selectedFile, setProgress);
      setResult(data);
      setStatus('success');
      setProgress(100);
      toast.success('Upload file ZIP thành công.');
      return data;
    } catch (err) {
      const message = err.response?.data?.detail || 'Upload thất bại. Vui lòng thử lại.';
      setError(message);
      setStatus('error');
      toast.error(message);
      return null;
    }
  };

  const reset = () => {
    setSelectedFile(null);
    setProgress(0);
    setStatus('idle');
    setResult(null);
    setError('');
  };

  return {
    selectedFile,
    progress,
    status,
    result,
    error,
    selectFile,
    upload,
    reset,
  };
};
