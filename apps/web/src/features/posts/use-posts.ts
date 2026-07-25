'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { deletePost, getPost, listPosts, type ListPostsFilters } from '@/lib/api/posts';

export function usePosts(workspaceId: string | null, filters: ListPostsFilters = {}) {
  return useQuery({
    queryKey: ['workspaces', workspaceId, 'posts', filters],
    queryFn: () => listPosts(workspaceId as string, filters),
    enabled: Boolean(workspaceId),
  });
}

export function usePost(workspaceId: string | null, postId: string | null) {
  return useQuery({
    queryKey: ['workspaces', workspaceId, 'posts', postId],
    queryFn: () => getPost(workspaceId as string, postId as string),
    enabled: Boolean(workspaceId) && Boolean(postId),
  });
}

export function useDeletePost(workspaceId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (postId: string) => deletePost(workspaceId as string, postId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['workspaces', workspaceId, 'posts'] }),
  });
}
