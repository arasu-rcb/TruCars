import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || 'http://localhost:5001/api'
});

// Add JWT token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('userToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    const isAuthRequest = typeof requestUrl === 'string' && requestUrl.startsWith('/auth/');
    const hasStoredSession = Boolean(localStorage.getItem('userToken'));

    if (error.response?.status === 401 && hasStoredSession && !isAuthRequest) {
      // Clear user data on unauthorized
      localStorage.removeItem('userToken');
      localStorage.removeItem('userData');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export default api;
