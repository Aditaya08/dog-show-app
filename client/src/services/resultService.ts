import api from './api';

export type ResultCategoryName = 'breed' | 'group' | 'show';
export type ResultAwardType =
  | 'BOB'
  | 'RBOB'
  | 'CC'
  | 'RCC'
  | 'BOS'
  | 'GROUP_1'
  | 'GROUP_2'
  | 'GROUP_3'
  | 'GROUP_4'
  | 'BIS'
  | 'RBIS';
export type ResultGender = 'MALE' | 'FEMALE';

export interface ShowResultRecord {
  id: string;
  awardType: ResultAwardType;
  judgeName: string | null;
  ringNumber: number | null;
  exhibitNumber: string;
  breedGroup: number;
  breedName: string;
  dogName: string;
  gender: ResultGender;
}

export interface ShowResultCategory {
  category: ResultCategoryName;
  results: ShowResultRecord[];
}

export interface ShowResultsResponse {
  showId: string;
  provisional: true;
  categories: ShowResultCategory[];
}

export const resultService = {
  async getShowResults(showId: string): Promise<ShowResultsResponse> {
    const response = await api.get<ShowResultsResponse>(`/shows/${showId}/results`);
    return response.data;
  },
};
