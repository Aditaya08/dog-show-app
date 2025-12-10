import api from './api';

export interface Show {
  id: string;
  show_name: string;
  show_date: string;
  venue?: string;
  city?: string;
  state?: string;
  country?: string;
  show_type?: 'Championship' | 'Open' | 'Specialty';
  status: 'Upcoming' | 'Ongoing' | 'Completed';
  created_by?: string;
}

export interface CreateShowInput {
  show_name: string;
  show_date: string;
  venue?: string;
  city?: string;
  state?: string;
  country?: string;
  show_type?: 'Championship' | 'Open' | 'Specialty';
  status?: 'Upcoming' | 'Ongoing' | 'Completed';
}

export const showService = {
  getAllShows: async (filters?: {
    status?: string;
    search?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<any[]> => {
    const response = await api.get('/shows', { params: filters });
    return response.data;
  },

  getShowById: async (id: string): Promise<any> => {
    const response = await api.get(`/shows/${id}`);
    return response.data;
  },

  create: async (data: CreateShowInput): Promise<Show> => {
    const response = await api.post('/shows', data);
    return response.data;
  },

  update: async (id: string, data: Partial<CreateShowInput>): Promise<Show> => {
    const response = await api.put(`/shows/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/shows/${id}`);
  },
};




