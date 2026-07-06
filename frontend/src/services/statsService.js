import api from './api';

export const statsService = {
  getStatsSummary: async () => {
    const response = await api.get('/stats/summary');
    return response.data.data;
  },
};
