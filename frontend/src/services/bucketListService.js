import api from './api';

export const bucketListService = {
  getBucketList: async () => {
    const response = await api.get('/bucket-list');
    return response.data.data;
  },

  addToBucketList: async (data) => {
    const response = await api.post('/bucket-list', data);
    return response.data;
  },

  deleteFromBucketList: async (id) => {
    const response = await api.delete(`/bucket-list/${id}`);
    return response.data;
  },
};
