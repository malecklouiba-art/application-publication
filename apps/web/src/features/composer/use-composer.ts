'use client';

import * as React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { uploadMedia } from '@/lib/api/media';
import { generateAiText } from '@/lib/api/ai';
import { createPost, updatePost } from '@/lib/api/posts';
import { usePost } from '@/features/posts/use-posts';
import { useComposerDraftStore } from '@/store/composer-draft-store';
import type { CreatePostInput, GenerateTextInput } from '@app/types';

export function useUploadMedia(workspaceId: string | null) {
  const addMedia = useComposerDraftStore((state) => state.addMedia);

  return useMutation({
    mutationFn: (file: File) => uploadMedia(workspaceId as string, file),
    onSuccess: (media) => addMedia(media),
  });
}

export function useGenerateAiText(workspaceId: string | null) {
  return useMutation({
    mutationFn: (input: Omit<GenerateTextInput, 'workspaceId'>) =>
      generateAiText({ ...input, workspaceId: workspaceId as string }),
  });
}

export function useCreatePost() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const reset = useComposerDraftStore((state) => state.reset);

  return useMutation({
    mutationFn: (input: CreatePostInput) => createPost(input),
    onSuccess: (_post, variables) => {
      queryClient.invalidateQueries({ queryKey: ['workspaces', variables.workspaceId, 'posts'] });
      reset();
      router.push('/dashboard');
    },
  });
}

export function useUpdatePost(workspaceId: string | null, postId: string) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const reset = useComposerDraftStore((state) => state.reset);

  return useMutation({
    mutationFn: (input: Omit<CreatePostInput, 'workspaceId'>) =>
      updatePost(workspaceId as string, postId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaces', workspaceId, 'posts'] });
      reset();
      router.push('/calendar');
    },
  });
}

// Loads an existing post into the shared draft store for editing — used when
// the Composer is opened from the calendar or the drafts list.
export function useLoadPostForEditing(workspaceId: string | null, postId: string | null) {
  const { data: post, isLoading } = usePost(workspaceId, postId);
  const loadFromPost = useComposerDraftStore((state) => state.loadFromPost);
  const editingPostId = useComposerDraftStore((state) => state.editingPostId);
  const reset = useComposerDraftStore((state) => state.reset);

  React.useEffect(() => {
    if (post && post.id !== editingPostId) {
      loadFromPost(post);
    }
  }, [post, editingPostId, loadFromPost]);

  React.useEffect(() => {
    if (!postId && editingPostId) {
      reset();
    }
  }, [postId, editingPostId, reset]);

  return { isLoading: Boolean(postId) && isLoading };
}
