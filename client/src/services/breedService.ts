import api from './api';

/** Scalar fields returned by getAllBreeds (Prisma Breed). */
export interface Breed {
  id: string;
  name: string;
  groupNumber: number;
  groupName: string;
  origin: string | null;
}

export const breedService = {
  getAllBreeds: async (): Promise<Breed[]> => {
    const response = await api.get<Breed[]>('/breeds');
    return response.data;
  },
};

