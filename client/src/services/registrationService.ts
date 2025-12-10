import api from './api';

export const registrationService = {
  getRegistrationsByShow: async (showId: string): Promise<any[]> => {
    const response = await api.get(`/shows/${showId}/dogs`);
    return response.data;
  },

  searchRegistrations: async (showId: string, breed: string, query: string): Promise<any[]> => {
    const response = await api.get(`/shows/${showId}/registrations/search`, {
      params: { breed, query },
    });
    return response.data;
  },

  validateExhibitNumber: async (showId: string, breed: string, exhibitNo: string): Promise<any> => {
    const response = await api.get(`/shows/${showId}/registrations/validate`, {
      params: { breed, exhibitNo },
    });
    return response.data;
  },

  createRegistration: async (showId: string, dogData: any): Promise<any> => {
    const response = await api.post(`/shows/${showId}/dogs`, {
      dogData,
      showDate: dogData.showDate,
    });
    return response.data;
  },

  updateRegistration: async (id: string, data: any): Promise<any> => {
    const response = await api.put(`/registrations/${id}`, data);
    return response.data;
  },

  deleteRegistration: async (id: string): Promise<void> => {
    await api.delete(`/registrations/${id}`);
  },
};
