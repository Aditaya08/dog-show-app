import api from './api';
import type { AwardRecord } from './awardService';
import type { Breed } from './breedService';

export type RegistrationStatus = 'REGISTERED' | 'APPROVED' | 'CHECKED_IN' | 'JUDGED' | 'WITHDRAWN';
export type PaymentStatus = 'PENDING' | 'PAID' | 'REFUNDED';
export type AgeClass = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
export type Gender = 'MALE' | 'FEMALE';

/** Prisma Dog scalar fields; DateTime values are JSON strings. */
export interface RegistrationDog {
  id: string;
  dogName: string;
  breedName: string;
  dateOfBirth: string;
  gender: Gender;
  color: string | null;
  microchipNumber: string | null;
  kcRegistrationNumber: string | null;
  ownerName: string;
  ownerAddress: string;
  ownerPhone: string;
  ownerEmail: string;
  breederName: string | null;
  sireName: string | null;
  damName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RegistrationRecord {
  id: string;
  showId: string;
  dogId: string;
  breedId: string;
  exhibitNumber: string;
  breedGroup: number;
  ageInMonths: number;
  ageClass: AgeClass;
  status: RegistrationStatus;
  paymentStatus: PaymentStatus;
  amount: number | null;
  notes: string | null;
  registeredAt: string;
  updatedAt: string;
}

/** List/create/update include dog and breed; the show roster also includes awards. */
export interface Registration extends RegistrationRecord {
  dog: RegistrationDog;
  breed: Breed;
}

export interface ShowRegistration extends Registration {
  awards: AwardRecord[];
}

export interface RegistrationSuggestion {
  exhibitNumber: string;
  dogName: string;
  ownerName: string;
  breedName: string;
}

export interface ValidatedExhibit extends RegistrationSuggestion {
  ageClass: AgeClass;
  breedGroup: number;
  registrationId: string;
  id: string;
}

export interface RegistrationDogInput {
  dogName: string;
  dateOfBirth: string;
  gender: Gender;
  ownerName: string;
  ownerAddress: string;
  ownerPhone: string;
  ownerEmail: string;
  color?: string | null;
  breederName?: string | null;
  sireName?: string | null;
  damName?: string | null;
  breed?: string;
  breedName?: string;
}

/** The create validator requires at least one breed name alias. */
export type CreateRegistrationInput = RegistrationDogInput & (
  { breed: string; breedName?: string } | { breed?: string; breedName: string }
) & {
  /** Forwarded for compatibility; the controller uses the stored show date. */
  showDate?: string;
};

export interface UpdateRegistrationInput extends Partial<RegistrationDogInput> {
  dog?: Partial<RegistrationDogInput>;
  status?: RegistrationStatus;
  paymentStatus?: PaymentStatus;
  amount?: number | null;
  notes?: string | null;
}

export const registrationService = {
  /** GET /registrations has no server-side filters; filters are applied to returned records. */
  getAll: async (filters?: { showId?: string; status?: RegistrationStatus }): Promise<Registration[]> => {
    const response = await api.get<Registration[]>('/registrations');
    const registrations = response.data;
    return registrations.filter((registration) =>
      (!filters?.showId || registration.showId === filters.showId) &&
      (!filters?.status || registration.status === filters.status)
    );
  },

  getRegistrationsByShow: async (showId: string): Promise<ShowRegistration[]> => {
    const response = await api.get<ShowRegistration[]>(`/shows/${showId}/dogs`);
    return response.data;
  },

  searchRegistrations: async (showId: string, breed: string, query: string): Promise<RegistrationSuggestion[]> => {
    const response = await api.get<RegistrationSuggestion[]>(`/shows/${showId}/registrations/search`, {
      params: { breed, query },
    });
    return response.data;
  },

  validateExhibitNumber: async (showId: string, breed: string, exhibitNo: string): Promise<ValidatedExhibit> => {
    const response = await api.get<ValidatedExhibit>(`/shows/${showId}/registrations/validate`, {
      params: { breed, exhibitNo },
    });
    return response.data;
  },

  createRegistration: async (showId: string, dogData: CreateRegistrationInput): Promise<Registration> => {
    const response = await api.post<Registration>(`/shows/${showId}/dogs`, {
      dogData,
      showDate: dogData.showDate,
    });
    return response.data;
  },

  updateRegistration: async (id: string, data: UpdateRegistrationInput): Promise<Registration> => {
    const response = await api.put<Registration>(`/registrations/${id}`, data);
    return response.data;
  },

  deleteRegistration: async (id: string): Promise<void> => {
    await api.delete(`/registrations/${id}`);
  },
};
