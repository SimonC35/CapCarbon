import type {
  ApiResponse,
  CreateSiteDto,
  UpdateSiteDto,
  SiteDto,
  SiteListItemDto,
  CalculationResultDto,
  LoginDto,
  RegisterDto,
  TokenResponseDto,
  AuthUserDto,
  DashboardSummaryDto,
  ComparisonRequestDto,
  ComparisonResponseDto,
  ImpactZonesResponseDto,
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

    update: (id: string, body: UpdateSiteDto): Promise<{ site: SiteDto; calculation: CalculationResultDto }> =>
      request(`/sites/${id}`, { method: 'PUT', body: JSON.stringify(body) }),

    delete: (id: string): Promise<void> =>
      request(`/sites/${id}`, { method: 'DELETE' }),

    getImpactZones: (id: string): Promise<ImpactZonesResponseDto> =>
      request(`/sites/${id}/impact-zones`),

    /** Returns a URL to stream the PDF — must be opened in a new tab with the auth token. */
    getReportPdfUrl: (id: string): string => `${BASE_URL}/sites/${id}/report.pdf`,
  },

  comparison: {
    compare: (body: ComparisonRequestDto): Promise<ComparisonResponseDto> =>
      request('/comparison/sites', { method: 'POST', body: JSON.stringify(body) }),
  },
};

/**
 * Downloads a PDF report for a site by fetching it with the auth token
 * and triggering a browser download.
 */
export async function downloadSiteReportPdf(siteId: string, siteName: string): Promise<void> {
  const response = await fetch(`${BASE_URL}/sites/${siteId}/report.pdf`, {
    headers: authHeaders(),
  });

  if (!response.ok) {
    throw new ApiError('REPORT_ERROR', `Erreur lors de la génération du rapport : ${response.statusText}`);
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `rapport-${siteName.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export { ApiError };
