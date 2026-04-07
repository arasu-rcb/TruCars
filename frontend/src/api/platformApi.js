import api from './axiosConfig';

const getStoredUserToken = () =>
  localStorage.getItem('userToken') || localStorage.getItem('token');

const extractApiErrorMessage = (error, fallbackMessage) => {
  const responseData = error?.response?.data;
  const validationErrors = Array.isArray(responseData?.error) ? responseData.error : [];

  if (validationErrors.length > 0) {
    return validationErrors
      .map((item) => item.msg || item.message)
      .filter(Boolean)
      .join(', ');
  }

  return responseData?.message || error?.message || fallbackMessage;
};

export const fetchCars = async (params = {}) => {
  const response = await api.get('/cars', { params });
  return response.data;
};

export const fetchCarById = async (id) => {
  const response = await api.get(`/cars/${id}`);
  return response.data;
};

export const fetchApprovedReviews = async () => {
  const response = await api.get('/testimonials');
  return response.data;
};

export const fetchBrands = async (params = {}) => {
  const response = await api.get('/brands', { params });
  return response.data;
};

export const submitTestimonial = async (testimonialData) => {
  const token = getStoredUserToken();
  if (!token) {
    throw new Error('Please log in to submit a testimonial.');
  }

  try {
    const response = await api.post('/testimonials', testimonialData);
    return response.data;
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Failed to submit testimonial.'));
  }
};

export const submitContactEnquiry = async (payload) => {
  try {
    const response = await api.post('/enquiries', payload);
    return response.data;
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Failed to submit enquiry.'));
  }
};

export const submitSellRequest = async (listingData, images = []) => {
  const token = getStoredUserToken();
  if (!token) {
    throw new Error('Please log in before submitting your car for sale.');
  }

  const formData = new FormData();
  Object.entries(listingData).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      formData.append(key, value);
    }
  });

  images.forEach((image) => {
    formData.append('images', image);
  });

  try {
    const response = await api.post('/listings', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Failed to submit listing.'));
  }
};

export const createOrder = async (payload) => {
  const token = getStoredUserToken();
  if (!token) {
    throw new Error('Please log in before placing an order.');
  }

  try {
    const response = await api.post('/orders', payload);
    return response.data;
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Failed to place order.'));
  }
};

export const fetchMyOrders = async () => {
  const token = getStoredUserToken();
  if (!token) {
    throw new Error('Please log in to view your orders.');
  }

  try {
    const response = await api.get('/orders/my');
    return response.data;
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Failed to fetch orders.'));
  }
};

export const updateUserProfile = async (userData) => {
  const token = getStoredUserToken();
  if (!token) {
    throw new Error('Please log in to update your profile.');
  }

  try {
    const response = await api.put('/users/profile', userData);
    return response.data;
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Failed to update profile.'));
  }
};

export const getCurrentUser = async () => {
  const token = getStoredUserToken();
  if (!token) {
    throw new Error('Please log in to view your profile.');
  }

  try {
    const response = await api.get('/auth/me');
    return response.data;
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Failed to fetch user data.'));
  }
};

export const checkCarOwnership = async (carId) => {
  const token = getStoredUserToken();
  if (!token) {
    return { isOwner: false };
  }

  try {
    const response = await api.get(`/cars/${carId}/ownership`);
    return response.data;
  } catch (error) {
    // If there's an error (like not logged in), assume not owner
    return { isOwner: false };
  }
};
