import type {
  ApiResponse,
  CreateSiteDto,
  SiteDto,
  SiteListItemDto,
  CalculationResultDto,
  LoginDto,
  RegisterDto,
  TokenResponseDto,
  AuthUserDto,
  DashboardSummaryDto,
} from '@carbonsite/types';
import { getToken } from './auth';

const BASE_URL = (import.meta.env['VITE_API_BASE_URL'] as string | undefined) ?? 'http://localhost:3001';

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

function authHeaders(): HeadersInit {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
      ...init?.headers,
    },
    ...init,
  });

  // 204 No Content
  if (response.status === 204) return undefined as T;

  const json = (await response.json()) as ApiResponse<T>;

  if (!json.success) {
    if (json.error.code === 'UNAUTHORIZED') {
      window.dispatchEvent(new Event('auth:unauthorized'));
    }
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
  auth: {
    login: (body: LoginDto): Promise<TokenResponseDto> =>
      request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),

    register: (body: RegisterDto): Promise<TokenResponseDto> =>
      request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),

    me: (): Promise<AuthUserDto> => request('/auth/me'),
  },

  dashboard: {
    getSummary: (): Promise<DashboardSummaryDto> => request('/dashboard/summary'),
  },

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
