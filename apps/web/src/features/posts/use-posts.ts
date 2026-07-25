'use client';

import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { deletePost, duplicatePost, getPost, listPosts, type ListPostsFilters } from '@/lib/api/posts';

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

// Clones the post server-side then hands off straight to the composer in
// edit mode, so the user lands on the copy ready to adjust and reschedule.
export function useDuplicatePost(workspaceId: string | null) {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: (postId: string) => duplicatePost(workspaceId as string, postId),
    onSuccess: (duplicated) => {
      queryClient.invalidateQueries({ queryKey: ['workspaces', workspaceId, 'posts'] });
      router.push(`/composer?postId=${duplicated.id}`);
    },
  });
}
