import { apiFetch } from '@/lib/api-client';
import type { TagDto } from '@app/types';

export function listTags(workspaceId: string): Promise<TagDto[]> {
  return apiFetch<TagDto[]>(`/api/tags?workspaceId=${workspaceId}`);
}

export function createTag(workspaceId: string, name: string, color?: string): Promise<TagDto> {
  return apiFetch<TagDto>('/api/tags', { method: 'POST', body: { workspaceId, name, color } });
}

export function deleteTag(workspaceId: string, tagId: string): Promise<void> {
  return apiFetch<void>(`/api/tags/${tagId}?workspaceId=${workspaceId}`, { method: 'DELETE' });
}
