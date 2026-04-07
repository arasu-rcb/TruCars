import api from './axiosConfig';

// Cars API
export const fetchCars = async (params = {}) => {
  try {
    const response = await api.get('/cars', { params });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const fetchCarById = async (id) => {
  try {
    const response = await api.get(`/cars/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Auth API
export const registerUser = async (userData) => {
  try {
    const response = await api.post('/auth/register', userData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const loginUser = async (credentials) => {
  try {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getCurrentUser = async () => {
  try {
    const response = await api.get('/auth/me');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Enquiries API
export const submitEnquiry = async (enquiryData) => {
  try {
    const response = await api.post('/enquiries', enquiryData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Testimonials API
export const fetchTestimonials = async () => {
  try {
    const response = await api.get('/testimonials');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const submitTestimonial = async (testimonialData) => {
  try {
    const response = await api.post('/testimonials', testimonialData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Listings API (for sell car)
export const createListing = async (listingData, images) => {
  try {
    const formData = new FormData();
    Object.keys(listingData).forEach(key => {
      formData.append(key, listingData[key]);
    });
    images.forEach(image => {
      formData.append('images', image);
    });

    const response = await api.post('/listings', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const fetchUserListings = async () => {
  try {
    const response = await api.get('/listings/my');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// RTO API
export const fetchStates = async () => {
  try {
    const response = await api.get('/rto/states');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const fetchDistricts = async (state) => {
  try {
    const response = await api.get(`/rto/districts/${state}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const fetchRTO = async (district) => {
  try {
    const response = await api.get(`/rto/rto/${district}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Car Models API
export const fetchBrands = async () => {
  try {
    const response = await api.get('/models/brands');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const fetchYears = async (brand) => {
  try {
    const response = await api.get(`/models/years/${brand}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const fetchModels = async (brand, year) => {
  try {
    const response = await api.get(`/models/models/${brand}/${year}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const fetchVariants = async (brand, year, model) => {
  try {
    const response = await api.get(`/models/variants/${brand}/${year}/${model}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};