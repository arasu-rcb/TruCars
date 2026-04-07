import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || 'http://localhost:5001/api'
});

// Add JWT token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminData');
      localStorage.removeItem('adminEmail');
      sessionStorage.removeItem('adminToken');
      sessionStorage.removeItem('adminData');
      sessionStorage.removeItem('adminEmail');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

export default api;
