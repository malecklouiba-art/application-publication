import { apiFetch } from '@/lib/api-client';
import type { SocialAccountDto } from '@app/types';

export type ConnectablePlatform = 'instagram' | 'facebook' | 'snapchat';

export function listSocialAccounts(workspaceId: string): Promise<SocialAccountDto[]> {
  return apiFetch<SocialAccountDto[]>(`/api/social-accounts?workspaceId=${workspaceId}`);
}

export function disconnectSocialAccount(id: string, workspaceId: string): Promise<void> {
  return apiFetch<void>(`/api/social-accounts/${id}?workspaceId=${workspaceId}`, {
    method: 'DELETE',
  });
}

export function getConnectUrl(
  workspaceId: string,
  platform: ConnectablePlatform,
): Promise<{ url: string }> {
  return apiFetch<{ url: string }>(
    `/api/social-accounts/connect/${platform}?workspaceId=${workspaceId}`,
  );
}
