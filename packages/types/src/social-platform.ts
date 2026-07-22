export const SOCIAL_PLATFORMS = [
  'INSTAGRAM',
  'FACEBOOK',
  'SNAPCHAT',
  'TIKTOK',
  'LINKEDIN',
  'TWITTER',
  'PINTEREST',
  'THREADS',
  'YOUTUBE',
] as const;

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

// Platforms wired up with live OAuth + publishing in the current phase.
// The rest are modeled end-to-end in the schema/UI but gated behind this flag
// until their provider integration ships — this is what keeps "add TikTok"
// a config change instead of a schema migration.
export const ENABLED_PLATFORMS: readonly SocialPlatform[] = ['INSTAGRAM', 'FACEBOOK', 'SNAPCHAT'];

export const POST_TYPES = ['POST', 'STORY', 'REEL'] as const;
export type PostType = (typeof POST_TYPES)[number];

// Which post types each platform supports — drives both the composer's
// format picker and the live preview panel.
export const PLATFORM_POST_TYPES: Record<SocialPlatform, readonly PostType[]> = {
  INSTAGRAM: ['POST', 'STORY', 'REEL'],
  FACEBOOK: ['POST', 'STORY', 'REEL'],
  SNAPCHAT: ['STORY'],
  TIKTOK: ['REEL'],
  LINKEDIN: ['POST'],
  TWITTER: ['POST'],
  PINTEREST: ['POST'],
  THREADS: ['POST'],
  YOUTUBE: ['REEL'],
};

export const PLATFORM_LABELS: Record<SocialPlatform, string> = {
  INSTAGRAM: 'Instagram',
  FACEBOOK: 'Facebook',
  SNAPCHAT: 'Snapchat',
  TIKTOK: 'TikTok',
  LINKEDIN: 'LinkedIn',
  TWITTER: 'X (Twitter)',
  PINTEREST: 'Pinterest',
  THREADS: 'Threads',
  YOUTUBE: 'YouTube Shorts',
};
