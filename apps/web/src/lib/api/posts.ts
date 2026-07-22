import { apiFetch } from '@/lib/api-client';
import type { PostDto, PostStatus } from '@app/types';

export function listPosts(workspaceId: string, status?: PostStatus): Promise<PostDto[]> {
  const params = new URLSearchParams({ workspaceId, ...(status ? { status } : {}) });
  return apiFetch<PostDto[]>(`/api/posts?${params.toString()}`);
}
