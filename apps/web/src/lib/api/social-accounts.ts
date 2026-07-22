import { apiFetch } from '@/lib/api-client';
import type { SocialAccountDto } from '@app/types';

export function listSocialAccounts(workspaceId: string): Promise<SocialAccountDto[]> {
  return apiFetch<SocialAccountDto[]>(`/api/social-accounts?workspaceId=${workspaceId}`);
}

export function disconnectSocialAccount(id: string, workspaceId: string): Promise<void> {
  return apiFetch<void>(`/api/social-accounts/${id}?workspaceId=${workspaceId}`, {
    method: 'DELETE',
  });
}
