'use client';

import { useQuery } from '@tanstack/react-query';
import { listSocialAccounts } from '@/lib/api/social-accounts';

export function useSocialAccounts(workspaceId: string | null) {
  return useQuery({
    queryKey: ['workspaces', workspaceId, 'social-accounts'],
    queryFn: () => listSocialAccounts(workspaceId as string),
    enabled: Boolean(workspaceId),
  });
}
