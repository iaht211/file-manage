import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60 * 60 * 1000,
});

export const uploadZipFile = async (file, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await apiClient.post('/api/uploads', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (event) => {
      if (!event.total || !onProgress) return;
      const percent = Math.round((event.loaded * 100) / event.total);
      onProgress(percent);
    },
  });

  return response.data;
};

export const getUploadedFiles = async () => {
  const response = await apiClient.get('/api/uploads');
  return response.data;
};

export const deleteUploadedFile = async (fileId) => {
  const response = await apiClient.delete(`/api/uploads/${fileId}`);
  return response.data;
};

export const getDownloadUrl = (fileId) => `${API_BASE_URL}/api/uploads/${fileId}/download`;

export const getApiBaseUrl = () => API_BASE_URL;
