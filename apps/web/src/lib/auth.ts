import type { AuthUserDto } from '@carbonsite/types';

const TOKEN_KEY = 'carbonsite_token';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

interface RawPayload {
  sub: string;
  email: string;
  name: string;
  exp: number;
}

function isRawPayload(v: unknown): v is RawPayload {
  return (
    typeof v === 'object' &&
    v !== null &&
    typeof (v as Record<string, unknown>)['sub'] === 'string' &&
    typeof (v as Record<string, unknown>)['email'] === 'string' &&
    typeof (v as Record<string, unknown>)['name'] === 'string' &&
    typeof (v as Record<string, unknown>)['exp'] === 'number'
  );
}

/** Decode JWT payload without verifying signature. Returns null if malformed or expired. */
export function decodeToken(token: string): AuthUserDto | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const raw = parts[1];
    if (!raw) return null;
    const json = JSON.parse(atob(raw.replace(/-/g, '+').replace(/_/g, '/'))) as unknown;
    if (!isRawPayload(json)) return null;
    if (json.exp * 1000 < Date.now()) return null;
    return { id: json.sub, email: json.email, name: json.name };
  } catch {
    return null;
  }
}
