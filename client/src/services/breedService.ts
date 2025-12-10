import api from './api';

export const breedService = {
  getAllBreeds: async (): Promise<any[]> => {
    const response = await api.get('/breeds');
    return response.data;
  },
};

