import { apiFetch, apiUpload } from '@/lib/api-client';
import type { MediaAssetDto } from '@app/types';

export interface ListMediaFilters {
  folder?: string;
  search?: string;
  favorite?: boolean;
  tagId?: string;
}

export interface UpdateMediaInput {
  altText?: string;
  folder?: string | null;
  isFavorite?: boolean;
  tagIds?: string[];
}

export function uploadMedia(
  workspaceId: string,
  file: File,
  folder?: string,
): Promise<MediaAssetDto> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('workspaceId', workspaceId);
  if (folder) formData.append('folder', folder);
  return apiUpload<MediaAssetDto>('/api/media', formData);
}

export function listMedia(
  workspaceId: string,
  filters: ListMediaFilters = {},
): Promise<MediaAssetDto[]> {
  const params = new URLSearchParams({ workspaceId });
  if (filters.folder) params.set('folder', filters.folder);
  if (filters.search) params.set('search', filters.search);
  if (filters.favorite) params.set('favorite', 'true');
  if (filters.tagId) params.set('tagId', filters.tagId);
  return apiFetch<MediaAssetDto[]>(`/api/media?${params.toString()}`);
}

export function listFolders(workspaceId: string): Promise<string[]> {
  return apiFetch<string[]>(`/api/media/folders?workspaceId=${workspaceId}`);
}

export function updateMedia(
  workspaceId: string,
  mediaId: string,
  input: UpdateMediaInput,
): Promise<MediaAssetDto> {
  return apiFetch<MediaAssetDto>(`/api/media/${mediaId}?workspaceId=${workspaceId}`, {
    method: 'PATCH',
    body: input,
  });
}

export function deleteMedia(workspaceId: string, mediaId: string): Promise<void> {
  return apiFetch<void>(`/api/media/${mediaId}?workspaceId=${workspaceId}`, { method: 'DELETE' });
}
