import api from './api';

export const tripService = {
  getAllTrips: async (params = {}) => {
    const response = await api.get('/trips', { params });
    return response.data.data;
  },

  getTripById: async (id) => {
    const response = await api.get(`/trips/${id}`);
    return response.data.data;
  },

  createTrip: async (data) => {
    const response = await api.post('/trips', data);
    return response.data;
  },

  updateTrip: async (id, data) => {
    const response = await api.patch(`/trips/${id}`, data);
    return response.data;
  },

  deleteTrip: async (id) => {
    const response = await api.delete(`/trips/${id}`);
    return response.data;
  },
};
