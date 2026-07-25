import { create } from 'zustand';
import type { MediaAssetDto, PostDto, PostType, RecurrenceFrequency } from '@app/types';

interface ComposerDraftState {
  editingPostId: string | null;
  type: PostType;
  caption: string;
  altText: string;
  location: string;
  firstComment: string;
  media: MediaAssetDto[];
  socialAccountIds: string[];
  scheduledAt: string | null;
  isRecurring: boolean;
  recurrenceFrequency: RecurrenceFrequency;
  recurrenceRule: string;
  recurrenceEndsAt: string | null;

  setType: (type: PostType) => void;
  setCaption: (caption: string) => void;
  setAltText: (altText: string) => void;
  setLocation: (location: string) => void;
  setFirstComment: (firstComment: string) => void;
  addMedia: (media: MediaAssetDto) => void;
  removeMedia: (mediaId: string) => void;
  toggleAccount: (accountId: string) => void;
  setScheduledAt: (scheduledAt: string | null) => void;
  setIsRecurring: (isRecurring: boolean) => void;
  setRecurrenceFrequency: (frequency: RecurrenceFrequency) => void;
  setRecurrenceRule: (rule: string) => void;
  setRecurrenceEndsAt: (date: string | null) => void;
  loadFromPost: (post: PostDto) => void;
  reset: () => void;
}

const initialState = {
  editingPostId: null as string | null,
  type: 'POST' as PostType,
  caption: '',
  altText: '',
  location: '',
  firstComment: '',
  media: [] as MediaAssetDto[],
  socialAccountIds: [] as string[],
  scheduledAt: null as string | null,
  isRecurring: false,
  recurrenceFrequency: 'NONE' as RecurrenceFrequency,
  recurrenceRule: '',
  recurrenceEndsAt: null as string | null,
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
  setIsRecurring: (isRecurring) => set({ isRecurring }),
  setRecurrenceFrequency: (recurrenceFrequency) => set({ recurrenceFrequency }),
  setRecurrenceRule: (recurrenceRule) => set({ recurrenceRule }),
  setRecurrenceEndsAt: (recurrenceEndsAt) => set({ recurrenceEndsAt }),
  loadFromPost: (post) =>
    set({
      editingPostId: post.id,
      type: post.type,
      caption: post.caption ?? '',
      altText: post.altText ?? '',
      location: post.location ?? '',
      firstComment: post.firstComment ?? '',
      media: post.media.map((item) => item.media),
      socialAccountIds: post.targets.map((target) => target.socialAccountId),
      scheduledAt: post.schedule?.scheduledAt ?? null,
      isRecurring: post.schedule?.isRecurring ?? false,
      recurrenceFrequency: post.schedule?.recurrenceFrequency ?? 'NONE',
      recurrenceRule: post.schedule?.recurrenceRule ?? '',
      recurrenceEndsAt: post.schedule?.recurrenceEndsAt ?? null,
    }),
  reset: () => set(initialState),
}));
