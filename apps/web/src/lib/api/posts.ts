import { apiFetch } from '@/lib/api-client';
import type { CreatePostInput, PostDto, PostStatus, PostType, SocialPlatform } from '@app/types';

export interface ListPostsFilters {
  status?: PostStatus;
  type?: PostType;
  platform?: SocialPlatform;
  from?: string;
  to?: string;
}

export function listPosts(workspaceId: string, filters: ListPostsFilters = {}): Promise<PostDto[]> {
  const params = new URLSearchParams({ workspaceId });
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
  }
  return apiFetch<PostDto[]>(`/api/posts?${params.toString()}`);
}

export function getPost(workspaceId: string, postId: string): Promise<PostDto> {
  return apiFetch<PostDto>(`/api/posts/${postId}?workspaceId=${workspaceId}`);
}

export function createPost(input: CreatePostInput): Promise<PostDto> {
  return apiFetch<PostDto>('/api/posts', { method: 'POST', body: input });
}

export function updatePost(
  workspaceId: string,
  postId: string,
  input: Omit<CreatePostInput, 'workspaceId'>,
): Promise<PostDto> {
  return apiFetch<PostDto>(`/api/posts/${postId}?workspaceId=${workspaceId}`, {
    method: 'PATCH',
    body: input,
  });
}

export function deletePost(workspaceId: string, postId: string): Promise<void> {
  return apiFetch<void>(`/api/posts/${postId}?workspaceId=${workspaceId}`, { method: 'DELETE' });
}

export function duplicatePost(workspaceId: string, postId: string): Promise<PostDto> {
  return apiFetch<PostDto>(`/api/posts/${postId}/duplicate?workspaceId=${workspaceId}`, {
    method: 'POST',
  });
}
