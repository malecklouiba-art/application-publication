'use client';

import { useQuery } from '@tanstack/react-query';
import { listPosts } from '@/lib/api/posts';
import type { PostStatus } from '@app/types';

export function usePosts(workspaceId: string | null, status?: PostStatus) {
  return useQuery({
    queryKey: ['workspaces', workspaceId, 'posts', status ?? 'all'],
    queryFn: () => listPosts(workspaceId as string, status),
    enabled: Boolean(workspaceId),
  });
}
