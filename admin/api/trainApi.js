import api from './axiosConfig';

export const fetchTrains = async () => {
  try {
    const response = await api.get('/trains');
    return response.data;
  } catch (error) {
    throw new Error(error?.response?.data?.message || 'Failed to fetch trains');
  }
};
