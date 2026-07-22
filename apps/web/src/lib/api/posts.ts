import { apiFetch } from '@/lib/api-client';
import type { CreatePostInput, PostDto, PostStatus } from '@app/types';

export function listPosts(workspaceId: string, status?: PostStatus): Promise<PostDto[]> {
  const params = new URLSearchParams({ workspaceId, ...(status ? { status } : {}) });
  return apiFetch<PostDto[]>(`/api/posts?${params.toString()}`);
}

export function createPost(input: CreatePostInput): Promise<PostDto> {
  return apiFetch<PostDto>('/api/posts', { method: 'POST', body: input });
}
