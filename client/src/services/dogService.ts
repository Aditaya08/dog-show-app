import api from './api';

export interface Dog {
  id: string;
  dog_name: string;
  breed: string;
  date_of_birth: string;
  gender?: 'Male' | 'Female';
  color?: string;
  microchip_number?: string;
  registration_number?: string;
  owner_name: string;
  owner_address?: string;
  owner_phone?: string;
  owner_email?: string;
  breeder_name?: string;
  sire_info?: string;
  dam_info?: string;
}

export interface CreateDogInput {
  dog_name: string;
  breed: string;
  date_of_birth: string;
  gender?: 'Male' | 'Female';
  color?: string;
  microchip_number?: string;
  registration_number?: string;
  owner_name: string;
  owner_address?: string;
  owner_phone?: string;
  owner_email?: string;
  breeder_name?: string;
  sire_info?: string;
  dam_info?: string;
}

export const dogService = {
  getAll: async (filters?: {
    search?: string;
    breed?: string;
    owner?: string;
  }): Promise<Dog[]> => {
    const response = await api.get('/dogs', { params: filters });
    return response.data;
  },

  getById: async (id: string): Promise<Dog> => {
    const response = await api.get(`/dogs/${id}`);
    return response.data;
  },

  create: async (data: CreateDogInput): Promise<Dog> => {
    const response = await api.post('/dogs', data);
    return response.data;
  },

  update: async (id: string, data: Partial<CreateDogInput>): Promise<Dog> => {
    const response = await api.put(`/dogs/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/dogs/${id}`);
  },

  getBreeds: async (group?: number): Promise<{ breeds: string[]; group?: number; groupName?: string }> => {
    const response = await api.get('/dogs/breeds', { params: group ? { group } : {} });
    return response.data;
  },
};




