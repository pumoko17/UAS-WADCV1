import api from './api';

export const photoService = {
  uploadPhoto: async (tripId, file, caption) => {
    const formData = new FormData();
    formData.append('photo', file);
    if (caption) formData.append('caption', caption);

    const response = await api.post(`/photos/trips/${tripId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getPhotosByTrip: async (tripId) => {
    const response = await api.get(`/photos/trips/${tripId}`);
    return response.data.data.data;
  },

  deletePhoto: async (id) => {
    const response = await api.delete(`/photos/${id}`);
    return response.data;
  },
};
