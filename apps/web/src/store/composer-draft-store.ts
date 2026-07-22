import { create } from 'zustand';
import type { MediaAssetDto, PostType } from '@app/types';

interface ComposerDraftState {
  type: PostType;
  caption: string;
  altText: string;
  location: string;
  firstComment: string;
  media: MediaAssetDto[];
  socialAccountIds: string[];
  scheduledAt: string | null;

  setType: (type: PostType) => void;
  setCaption: (caption: string) => void;
  setAltText: (altText: string) => void;
  setLocation: (location: string) => void;
  setFirstComment: (firstComment: string) => void;
  addMedia: (media: MediaAssetDto) => void;
  removeMedia: (mediaId: string) => void;
  toggleAccount: (accountId: string) => void;
  setScheduledAt: (scheduledAt: string | null) => void;
  reset: () => void;
}

const initialState = {
  type: 'POST' as PostType,
  caption: '',
  altText: '',
  location: '',
  firstComment: '',
  media: [] as MediaAssetDto[],
  socialAccountIds: [] as string[],
  scheduledAt: null as string | null,
};

// Shared between the Composer form and the always-visible PreviewPanel:
// every keystroke here should be reflected in the live preview instantly.
export const useComposerDraftStore = create<ComposerDraftState>((set) => ({
  ...initialState,

  setType: (type) => set({ type }),
  setCaption: (caption) => set({ caption }),
  setAltText: (altText) => set({ altText }),
  setLocation: (location) => set({ location }),
  setFirstComment: (firstComment) => set({ firstComment }),
  addMedia: (media) => set((state) => ({ media: [...state.media, media] })),
  removeMedia: (mediaId) =>
    set((state) => ({ media: state.media.filter((item) => item.id !== mediaId) })),
  toggleAccount: (accountId) =>
    set((state) => ({
      socialAccountIds: state.socialAccountIds.includes(accountId)
        ? state.socialAccountIds.filter((id) => id !== accountId)
        : [...state.socialAccountIds, accountId],
    })),
  setScheduledAt: (scheduledAt) => set({ scheduledAt }),
  reset: () => set(initialState),
}));
