'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  deleteMedia,
  listFolders,
  listMedia,
  updateMedia,
  uploadMedia,
  type ListMediaFilters,
  type UpdateMediaInput,
} from '@/lib/api/media';

export function useMedia(workspaceId: string | null, filters: ListMediaFilters = {}) {
  return useQuery({
    queryKey: ['workspaces', workspaceId, 'media', filters],
    queryFn: () => listMedia(workspaceId as string, filters),
    enabled: Boolean(workspaceId),
  });
}

export function useFolders(workspaceId: string | null) {
  return useQuery({
    queryKey: ['workspaces', workspaceId, 'media-folders'],
    queryFn: () => listFolders(workspaceId as string),
    enabled: Boolean(workspaceId),
    // Upload/update already invalidate this explicitly — the folder list
    // otherwise changes rarely.
    staleTime: 5 * 60_000,
  });
}

export function useUploadMediaToLibrary(workspaceId: string | null, folder?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => uploadMedia(workspaceId as string, file, folder),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaces', workspaceId, 'media'] });
      queryClient.invalidateQueries({ queryKey: ['workspaces', workspaceId, 'media-folders'] });
    },
  });
}

export function useUpdateMedia(workspaceId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ mediaId, input }: { mediaId: string; input: UpdateMediaInput }) =>
      updateMedia(workspaceId as string, mediaId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaces', workspaceId, 'media'] });
      queryClient.invalidateQueries({ queryKey: ['workspaces', workspaceId, 'media-folders'] });
    },
  });
}

export function useDeleteMedia(workspaceId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (mediaId: string) => deleteMedia(workspaceId as string, mediaId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['workspaces', workspaceId, 'media'] }),
  });
}
