import api from './api';

export const awardService = {
  getAwardGridData: async (showId: string): Promise<any[]> => {
    const response = await api.get(`/shows/${showId}/awards/grid-data`);
    return response.data;
  },

  createAward: async (showId: string, awardData: any): Promise<any> => {
    const response = await api.post('/awards', {
      ...awardData,
      showId,
    });
    return response.data;
  },

  deleteAward: async (awardId: string): Promise<void> => {
    await api.delete(`/awards/${awardId}`);
  },
};
