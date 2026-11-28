import api from './api';
import type { Registration, RegistrationDog, RegistrationRecord, ValidatedExhibit } from './registrationService';

export type AwardType = 'BOB' | 'RBOB' | 'CC' | 'RCC' | 'BOS' | 'GROUP_1' | 'GROUP_2' | 'GROUP_3' | 'GROUP_4' | 'BIS' | 'RBIS';

/** Prisma Award scalar fields shared by reads, writes, and roster awards. */
export interface AwardRecord {
  id: string;
  showId: string;
  registrationId: string;
  awardType: AwardType;
  judgeName: string | null;
  ringNumber: number | null;
  notes: string | null;
  awardedAt: string;
}

export interface Award extends AwardRecord {
  registration: Registration;
}

/** POST /awards includes the registration and dog, but not the breed relation returned by GET. */
export interface AwardWriteResult extends AwardRecord {
  registration: RegistrationRecord & { dog: RegistrationDog };
}

export interface CreateAwardInput {
  showId: string;
  registrationId: string;
  awardType: AwardType;
  judgeName?: string | null;
  ringNumber?: number | null;
  notes?: string | null;
}

export interface AwardGridExhibit extends ValidatedExhibit {
  awardId?: string;
}

export interface AwardGridGroup {
  type: 'group';
  groupNumber: number;
  groupName: string;
}

export interface AwardGridBreed {
  type: 'breed';
  breedName: string;
  groupNumber: number;
  entryCount: number;
  showId: string;
  awards: Record<'BOB' | 'RBOB' | 'CC' | 'RCC', AwardGridExhibit | null>;
}

/** Mirrors the grid controller projection, without imposing award cardinality rules. */
export type AwardGridRow = AwardGridGroup | AwardGridBreed | { type: 'separator' };

export const awardService = {
  getAll: async (filters?: { showId?: string }): Promise<Award[]> => {
    const response = await api.get<Award[]>('/awards');
    const awards = response.data;
    return filters?.showId ? awards.filter((award) => award.showId === filters.showId) : awards;
  },

  create: async (awardData: CreateAwardInput): Promise<AwardWriteResult> => {
    const response = await api.post<AwardWriteResult>('/awards', awardData);
    return response.data;
  },

  delete: async (awardId: string): Promise<void> => {
    await api.delete(`/awards/${awardId}`);
  },

  getAwardGridData: async (showId: string): Promise<AwardGridRow[]> => {
    const response = await api.get<AwardGridRow[]>(`/shows/${showId}/awards/grid-data`);
    return response.data;
  },

  createAward: async (
    showId: string,
    awardData: Omit<CreateAwardInput, 'showId'>,
  ): Promise<AwardWriteResult> => {
    const response = await api.post<AwardWriteResult>('/awards', {
      ...awardData,
      showId,
    });
    return response.data;
  },

  deleteAward: async (awardId: string): Promise<void> => {
    await api.delete(`/awards/${awardId}`);
  },
};
