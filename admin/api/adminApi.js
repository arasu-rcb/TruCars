import api from './axiosConfig';

const extractApiErrorMessage = (error) => {
  const responseData = error?.response?.data || error;
  const validationErrors = Array.isArray(responseData?.error) ? responseData.error : [];

  if (validationErrors.length > 0) {
    return validationErrors
      .map((item) => item.msg || item.message)
      .filter(Boolean)
      .join(', ');
  }

  return responseData?.message || error?.message || 'Request failed';
};

const unwrap = async (request) => {
  try {
    const response = await request;
    return response.data;
  } catch (error) {
    throw new Error(extractApiErrorMessage(error));
  }
};

export const adminLogin = (credentials) => unwrap(api.post('/auth/admin/login', credentials));
export const fetchEnquiries = (params = {}) => unwrap(api.get('/enquiries', { params }));
export const replyToEnquiry = (id, replyData) => unwrap(api.put(`/enquiries/${id}/reply`, replyData));
export const updateEnquiryStatus = (id, statusData) => unwrap(api.put(`/enquiries/${id}/status`, statusData));
export const deleteEnquiry = (id) => unwrap(api.delete(`/enquiries/${id}`));

export const fetchListings = (params = {}) => unwrap(api.get('/listings', { params }));
export const updateListingStatus = (id, statusData) => unwrap(api.put(`/listings/${id}/status`, statusData));
export const deleteListing = (id) => unwrap(api.delete(`/listings/${id}`));

export const fetchTestimonials = () => unwrap(api.get('/testimonials/admin'));
export const updateTestimonialStatus = (id, statusData) => unwrap(api.put(`/testimonials/${id}/status`, statusData));
export const updateTestimonial = (id, testimonialData) => unwrap(api.put(`/testimonials/${id}`, testimonialData));
export const deleteTestimonial = (id) => unwrap(api.delete(`/testimonials/${id}`));

export const fetchUsers = (params = {}) => unwrap(api.get('/users', { params }));
export const updateUser = (id, userData) => unwrap(api.put(`/users/${id}`, userData));
export const deleteUser = (id) => unwrap(api.delete(`/users/${id}`));
export const blockUser = (id, payload) => unwrap(api.patch(`/users/${id}/block`, payload));
export const resetUserPassword = (id, payload) => unwrap(api.patch(`/users/${id}/reset-password`, payload));

export const fetchCars = (params = {}) => unwrap(api.get('/cars', { params }));
export const fetchBrands = (params = {}) => unwrap(api.get('/brands', { params }));
export const fetchCarModels = () => unwrap(api.get('/models'));
export const createCarModel = (payload) => unwrap(api.post('/models', payload));
export const updateCarModel = (id, payload) => unwrap(api.put(`/models/${id}`, payload));
export const deleteCarModel = (id) => unwrap(api.delete(`/models/${id}`));

const buildCarFormData = (carData) => {
  const formData = new FormData();

  Object.entries(carData).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') {
      return;
    }

    if (key === 'images' && Array.isArray(value)) {
      value.forEach((file) => {
        if (file instanceof File) {
          formData.append('images', file);
        }
      });
      return;
    }

    if (key === 'existingImages' && Array.isArray(value)) {
      formData.append('existingImages', JSON.stringify(value));
      return;
    }

    if (key === 'logo') {
      if (value instanceof File) {
        formData.append('logo', value);
      }
      return;
    }

    formData.append(key, value);
  });

  return formData;
};

export const createCar = (carData) =>
  unwrap(
    api.post('/cars', buildCarFormData(carData), {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  );

export const updateCar = (id, carData) =>
  unwrap(
    api.put(`/cars/${id}`, buildCarFormData(carData), {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  );
export const deleteCar = (id) => unwrap(api.delete(`/cars/${id}`));
export const createBrand = (brandData) =>
  unwrap(
    api.post('/brands', buildCarFormData(brandData), {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  );
export const updateBrand = (id, brandData) =>
  unwrap(
    api.put(`/brands/${id}`, buildCarFormData(brandData), {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  );
export const deleteBrand = (id) => unwrap(api.delete(`/brands/${id}`));

// Order management functions
export const fetchOrders = (params = {}) => unwrap(api.get('/orders', { params }));
export const fetchDashboardStats = () => unwrap(api.get('/admin/dashboard'));
export const updateOrderStatus = (id, statusData) => unwrap(api.patch(`/orders/${id}/status`, statusData));
