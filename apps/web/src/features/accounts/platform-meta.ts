import type { SocialPlatform } from '@app/types';

// Minimal, restrained platform identity: a label + accent dot, no brand
// logos (keeps the design system's "very few colors" constraint) and no
// runtime dependency on brand-icon packages.
export const PLATFORM_ACCENT: Record<SocialPlatform, string> = {
  INSTAGRAM: 'bg-fuchsia-500',
  FACEBOOK: 'bg-blue-500',
  SNAPCHAT: 'bg-yellow-400',
  TIKTOK: 'bg-neutral-400',
  LINKEDIN: 'bg-neutral-400',
  TWITTER: 'bg-neutral-400',
  PINTEREST: 'bg-neutral-400',
  THREADS: 'bg-neutral-400',
  YOUTUBE: 'bg-neutral-400',
};
