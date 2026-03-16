// ─── Auth DTOs ─────────────────────────────────────────────────────────────────

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  name: string;
}

export interface AuthUserDto {
  id: string;
  email: string;
  name: string;
}

export interface TokenResponseDto {
  token: string;
  user: AuthUserDto;
}
