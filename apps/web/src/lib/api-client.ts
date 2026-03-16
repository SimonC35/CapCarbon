import type {
  ApiResponse,
  CreateSiteDto,
  SiteDto,
  SiteListItemDto,
  CalculationResultDto,
} from '@carbonsite/types';

const BASE_URL = import.meta.env['VITE_API_BASE_URL'] as string ?? 'http://localhost:3001';

class ApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly details?: Record<string, string[]>,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });

  const json = (await response.json()) as ApiResponse<T>;

  if (!json.success) {
    throw new ApiError(json.error.code, json.error.message, json.error.details);
  }

  return json.data;
}

export type CreateSiteResult = { site: SiteDto; calculation: CalculationResultDto };
export type SiteDetailResult = {
  site: SiteDto;
  latestCalculation: CalculationResultDto | null;
  history: CalculationResultDto[];
};

export const apiClient = {
  sites: {
    create: (body: CreateSiteDto): Promise<CreateSiteResult> =>
      request('/sites', { method: 'POST', body: JSON.stringify(body) }),

    list: (): Promise<SiteListItemDto[]> => request('/sites'),

    getById: (id: string): Promise<SiteDetailResult> => request(`/sites/${id}`),

    recalculate: (id: string): Promise<CalculationResultDto> =>
      request(`/sites/${id}/calculate`, { method: 'POST' }),

    delete: (id: string): Promise<void> =>
      request(`/sites/${id}`, { method: 'DELETE' }),
  },
};

export { ApiError };
