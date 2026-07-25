'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createTag, deleteTag, listTags } from '@/lib/api/tags';

export function useTags(workspaceId: string | null) {
  return useQuery({
    queryKey: ['workspaces', workspaceId, 'tags'],
    queryFn: () => listTags(workspaceId as string),
    enabled: Boolean(workspaceId),
  });
}

export function useCreateTag(workspaceId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ name, color }: { name: string; color?: string }) =>
      createTag(workspaceId as string, name, color),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['workspaces', workspaceId, 'tags'] }),
  });
}

export function useDeleteTag(workspaceId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (tagId: string) => deleteTag(workspaceId as string, tagId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaces', workspaceId, 'tags'] });
      queryClient.invalidateQueries({ queryKey: ['workspaces', workspaceId, 'media'] });
    },
  });
}
