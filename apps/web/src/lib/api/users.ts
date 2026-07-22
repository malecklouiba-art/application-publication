import { apiFetch } from '@/lib/api-client';
import type { UserDto } from '@app/types';

export function getMe(): Promise<UserDto> {
  return apiFetch<UserDto>('/api/users/me');
}

export function updateMe(input: { name?: string; avatarUrl?: string }): Promise<UserDto> {
  return apiFetch<UserDto>('/api/users/me', { method: 'PATCH', body: input });
}
