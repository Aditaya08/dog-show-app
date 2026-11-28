import api from './api';

/** Legacy list/form shape used by the older Shows page. */
export interface Show {
  id: string;
  show_name: string;
  show_date: string;
  venue?: string;
  city?: string;
  state?: string;
  country?: string;
  show_type?: 'Championship' | 'Open' | 'Specialty';
  status: 'Upcoming' | 'Open for Entries' | 'Ongoing' | 'Completed';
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
  status?: 'Upcoming' | 'Open for Entries' | 'Ongoing' | 'Completed';
}

type LegacyShowStatus = Show['status'];

function legacyShowStatus(status: ShowStatus): LegacyShowStatus {
  switch (status) {
    case 'UPCOMING': return 'Upcoming';
    case 'OPEN_FOR_ENTRIES': return 'Open for Entries';
    case 'ONGOING': return 'Ongoing';
    case 'COMPLETED': return 'Completed';
  }
}

function legacyShowType(showType: ShowType): NonNullable<Show['show_type']> {
  switch (showType) {
    case 'CHAMPIONSHIP': return 'Championship';
    case 'OPEN': return 'Open';
    case 'SPECIALTY': return 'Specialty';
  }
}

function toLegacyShow(show: ShowResponse): Show {
  return {
    id: show.id,
    show_name: show.showName,
    show_date: show.showDate,
    venue: show.venue,
    city: show.city,
    state: show.state,
    country: show.country,
    show_type: legacyShowType(show.showType),
    status: legacyShowStatus(show.status),
  };
}

export type ShowStatus = 'UPCOMING' | 'OPEN_FOR_ENTRIES' | 'ONGOING' | 'COMPLETED';
export type ShowType = 'CHAMPIONSHIP' | 'OPEN' | 'SPECIALTY';

/** Serialized Show fields returned by the show API's Prisma queries. */
export interface ShowResponse {
  id: string;
  showName: string;
  showDate: string;
  closingDate: string;
  venue: string;
  city: string;
  state: string;
  country: string;
  showType: ShowType;
  status: ShowStatus;
  entryFee: number;
  maxEntries: number | null;
  currentEntries: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy?: { id: string; username: string; email: string };
}

/** Request fields accepted by the controller, including its legacy form aliases. */
export type ShowWriteInput = Partial<{
  showName: string;
  show_name: string;
  showDate: string;
  show_date: string;
  closingDate: string;
  venue: string;
  city: string;
  state: string;
  country: string;
  showType: ShowType | CreateShowInput['show_type'];
  show_type: ShowType | CreateShowInput['show_type'];
  status: ShowStatus | LegacyShowStatus;
  entryFee: number;
  maxEntries: number | null;
  notes: string | null;
}>;

/** Convert legacy form labels to server enums; omitted patch fields stay omitted. */
function toShowWritePayload(data: ShowWriteInput): ShowWriteInput {
  const { status, ...fields } = data;
  if (status === undefined) return fields;

  const statuses: Record<LegacyShowStatus | ShowStatus, ShowStatus> = {
    Upcoming: 'UPCOMING',
    'Open for Entries': 'OPEN_FOR_ENTRIES',
    Ongoing: 'ONGOING',
    Completed: 'COMPLETED',
    UPCOMING: 'UPCOMING',
    OPEN_FOR_ENTRIES: 'OPEN_FOR_ENTRIES',
    ONGOING: 'ONGOING',
    COMPLETED: 'COMPLETED',
  };
  return { ...fields, status: statuses[status] };
}

export interface ShowQuery {
  status?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
}

export const showService = {
  /** Compatibility adapter for older screens; the route itself returns camelCase Prisma records. */
  getAll: async (filters?: ShowQuery): Promise<Show[]> => {
    const normalizedFilters = filters?.status
      ? { ...filters, status: filters.status.toUpperCase().replace(/ /g, '_') }
      : filters;
    const response = await api.get<ShowResponse[]>('/shows', { params: normalizedFilters });
    return response.data.map(toLegacyShow);
  },

  getAllShows: async (filters?: ShowQuery): Promise<ShowResponse[]> => {
    const response = await api.get<ShowResponse[]>('/shows', { params: filters });
    return response.data;
  },

  getShowById: async (id: string): Promise<ShowResponse> => {
    const response = await api.get<ShowResponse>(`/shows/${id}`);
    return response.data;
  },

  create: async (data: CreateShowInput | ShowWriteInput): Promise<ShowResponse> => {
    const response = await api.post<ShowResponse>('/shows', toShowWritePayload(data));
    return response.data;
  },

  update: async (id: string, data: Partial<CreateShowInput> | ShowWriteInput): Promise<ShowResponse> => {
    const response = await api.put<ShowResponse>(`/shows/${id}`, toShowWritePayload(data));
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/shows/${id}`);
  },
};




