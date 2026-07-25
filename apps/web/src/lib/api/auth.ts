import { apiFetch } from '@/lib/api-client';
import type { AuthTokensDto } from '@app/types';

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export function register(input: RegisterInput): Promise<AuthTokensDto> {
  return apiFetch<AuthTokensDto>('/api/auth/register', {
    method: 'POST',
    body: input,
    skipAuth: true,
  });
}

export function login(input: LoginInput): Promise<AuthTokensDto> {
  return apiFetch<AuthTokensDto>('/api/auth/login', {
    method: 'POST',
    body: input,
    skipAuth: true,
  });
}

export function logout(refreshToken: string): Promise<void> {
  return apiFetch<void>('/api/auth/logout', {
    method: 'POST',
    body: { refreshToken },
    skipAuth: true,
  });
}
