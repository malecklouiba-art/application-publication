'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { uploadMedia } from '@/lib/api/media';
import { generateAiText } from '@/lib/api/ai';
import { createPost } from '@/lib/api/posts';
import { useComposerDraftStore } from '@/store/composer-draft-store';
import type { CreatePostInput, GenerateTextInput } from '@app/types';

export function useUploadMedia(workspaceId: string | null) {
  const addMedia = useComposerDraftStore((state) => state.addMedia);

  return useMutation({
    mutationFn: (file: File) => uploadMedia(workspaceId as string, file),
    onSuccess: (media) => addMedia(media),
  });
}

export function useGenerateAiText() {
  return useMutation({
    mutationFn: (input: GenerateTextInput) => generateAiText(input),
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
