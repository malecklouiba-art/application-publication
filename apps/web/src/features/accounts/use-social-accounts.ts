'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  disconnectSocialAccount,
  getConnectUrl,
  listSocialAccounts,
  type ConnectablePlatform,
} from '@/lib/api/social-accounts';

export function useSocialAccounts(workspaceId: string | null) {
  return useQuery({
    queryKey: ['workspaces', workspaceId, 'social-accounts'],
    queryFn: () => listSocialAccounts(workspaceId as string),
    enabled: Boolean(workspaceId),
    // Connect/disconnect already invalidate this explicitly — a longer
    // staleTime here only cuts redundant background refetches, since the
    // account list otherwise changes rarely.
    staleTime: 5 * 60_000,
  });
}

export function useDisconnectSocialAccount(workspaceId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (accountId: string) => disconnectSocialAccount(accountId, workspaceId as string),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['workspaces', workspaceId, 'social-accounts'] }),
  });
}

// Fetches the provider's authorization URL, then hands off the whole browser
// tab to it — the OAuth dialog can't happen inside a fetch/XHR.
export function useConnectSocialAccount(workspaceId: string | null) {
  return useMutation({
    mutationFn: async (platform: ConnectablePlatform) => {
      const { url } = await getConnectUrl(workspaceId as string, platform);
      return url;
    },
    onSuccess: (url) => {
      window.location.href = url;
    },
  });
}
