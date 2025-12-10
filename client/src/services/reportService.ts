import api from './api';

export const reportService = {
  getShowEntryReport: async (showId: string) => {
    const response = await api.get(`/reports/show/${showId}/entries`);
    return response.data;
  },

  getBreedDistribution: async (showId?: string) => {
    const response = await api.get('/reports/breed-distribution', {
      params: showId ? { showId } : {},
    });
    return response.data;
  },

  getClassDistribution: async (showId?: string) => {
    const response = await api.get('/reports/class-distribution', {
      params: showId ? { showId } : {},
    });
    return response.data;
  },

  getGroupDistribution: async (showId?: string) => {
    const response = await api.get('/reports/group-distribution', {
      params: showId ? { showId } : {},
    });
    return response.data;
  },

  getAwardsSummary: async (showId?: string) => {
    const response = await api.get('/reports/awards-summary', {
      params: showId ? { showId } : {},
    });
    return response.data;
  },

  getJudgesBook: async (showId: string) => {
    const response = await api.get(`/reports/show/${showId}/judges-book`);
    return response.data;
  },
};




