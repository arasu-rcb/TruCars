import api from './axiosConfig';

const extractApiErrorMessage = (error, fallbackMessage) => {
  const responseData = error?.response?.data || error;
  const validationErrors = Array.isArray(responseData?.error) ? responseData.error : [];

  if (validationErrors.length > 0) {
    return validationErrors
      .map((item) => item.msg || item.message)
      .filter(Boolean)
      .join(', ');
  }

  return responseData?.message || error?.message || fallbackMessage;
};

const isAdminLoginRedirectError = (error) =>
  error?.response?.status === 403 &&
  (error?.response?.data?.message || '').toLowerCase().includes('admin login endpoint');

// Auth API functions
export const loginUser = async (credentials) => {
  try {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  } catch (error) {
    if (isAdminLoginRedirectError(error)) {
      try {
        const adminResponse = await api.post('/auth/admin/login', credentials);
        return adminResponse.data;
      } catch (adminError) {
        throw new Error(extractApiErrorMessage(adminError, 'Login failed. Please try again.'));
      }
    }

    throw new Error(extractApiErrorMessage(error, 'Login failed. Please try again.'));
  }
};

export const registerUser = async (userData) => {
  try {
    const response = await api.post('/auth/register', userData);
    return response.data;
  } catch (error) {
    if (error.message === 'Network Error') {
      throw new Error('Network Error: Backend not reachable or CORS blocked. Check backend URL and CORS settings.');
    }

    throw new Error(extractApiErrorMessage(error, 'Registration failed. Please try again.'));
  }
};

export const getCurrentUser = async () => {
  try {
    const response = await api.get('/auth/me');
    return response.data;
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Failed to fetch current user.'));
  }
};
