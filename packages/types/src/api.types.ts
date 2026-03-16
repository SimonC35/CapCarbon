// ─── API response envelope ────────────────────────────────────────────────────
// All API responses are wrapped in one of these two shapes.
// This makes frontend error handling consistent and predictable.

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]> | undefined; // field-level validation errors
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

// ─── Health check ─────────────────────────────────────────────────────────────

export interface HealthDto {
  status: 'ok';
  timestamp: string;
  version: string;
}
