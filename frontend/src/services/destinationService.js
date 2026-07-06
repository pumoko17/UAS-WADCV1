import api from './api';

export const destinationService = {
  getDestinationsByTrip: async (tripId) => {
    const response = await api.get(`/destinations/trips/${tripId}`);
    return response.data.data.data;
  },

  addDestination: async (tripId, data) => {
    const response = await api.post(`/destinations/trips/${tripId}`, data);
    return response.data;
  },

  updateDestination: async (id, data) => {
    const response = await api.patch(`/destinations/${id}`, data);
    return response.data;
  },

  deleteDestination: async (id) => {
    const response = await api.delete(`/destinations/${id}`);
    return response.data;
  },
};
