// Single-file barrel by design: Node's native TypeScript type-stripping
// (default-on for the versions this monorepo targets) requires explicit
// extensions on relative import specifiers, which conflicts with how
// Next.js/webpack and ts-node otherwise resolve this workspace package.
// Keeping every shared type in one file with no internal relative imports
// sidesteps that entirely, for every consumer (apps/api, apps/web).

// ---------------------------------------------------------------------------
// Social platforms
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export interface UserDto {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
}

export interface AuthTokensDto {
  accessToken: string;
  refreshToken: string;
}

// ---------------------------------------------------------------------------
// Workspaces
// ---------------------------------------------------------------------------

export const WORKSPACE_ROLES = ['OWNER', 'ADMIN', 'EDITOR', 'VIEWER'] as const;
export type WorkspaceRole = (typeof WORKSPACE_ROLES)[number];

export interface WorkspaceDto {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  timezone: string;
  createdAt: string;
}

export interface WorkspaceMemberDto {
  id: string;
  workspaceId: string;
  userId: string;
  role: WorkspaceRole;
  joinedAt: string | null;
  user: {
    id: string;
    name: string;
    email: string;
    avatarUrl?: string | null;
  };
}

// ---------------------------------------------------------------------------
// Social accounts
// ---------------------------------------------------------------------------

export const SOCIAL_ACCOUNT_STATUSES = ['CONNECTED', 'EXPIRED', 'ERROR', 'DISCONNECTED'] as const;
export type SocialAccountStatus = (typeof SOCIAL_ACCOUNT_STATUSES)[number];

export interface SocialAccountDto {
  id: string;
  workspaceId: string;
  platform: SocialPlatform;
  username: string;
  displayName?: string | null;
  avatarUrl?: string | null;
  status: SocialAccountStatus;
}

// ---------------------------------------------------------------------------
// Posts
// ---------------------------------------------------------------------------

export const POST_STATUSES = [
  'DRAFT',
  'SCHEDULED',
  'PUBLISHING',
  'PUBLISHED',
  'FAILED',
  'CANCELLED',
] as const;

export type PostStatus = (typeof POST_STATUSES)[number];

export interface TagDto {
  id: string;
  workspaceId: string;
  name: string;
  color?: string | null;
}

export interface MediaAssetDto {
  id: string;
  type: 'IMAGE' | 'VIDEO';
  url: string;
  thumbnailUrl?: string | null;
  altText?: string | null;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  width?: number | null;
  height?: number | null;
  durationSeconds?: number | null;
  folder?: string | null;
  isFavorite: boolean;
  tags: TagDto[];
  createdAt: string;
}

export interface PostMediaDto {
  mediaId: string;
  position: number;
  media: MediaAssetDto;
}

export interface PostTargetDto {
  id: string;
  socialAccountId: string;
  captionOverride?: string | null;
  status: 'PENDING' | 'PUBLISHING' | 'PUBLISHED' | 'FAILED' | 'CANCELLED';
  errorMessage?: string | null;
  socialAccount: SocialAccountDto;
}

export const RECURRENCE_FREQUENCIES = ['NONE', 'DAILY', 'WEEKLY', 'MONTHLY', 'CUSTOM'] as const;
export type RecurrenceFrequency = (typeof RECURRENCE_FREQUENCIES)[number];

export const RECURRENCE_FREQUENCY_LABELS: Record<RecurrenceFrequency, string> = {
  NONE: 'Ne se répète pas',
  DAILY: 'Tous les jours',
  WEEKLY: 'Toutes les semaines',
  MONTHLY: 'Tous les mois',
  CUSTOM: 'Intervalle personnalisé',
};

export interface ScheduleDto {
  id: string;
  scheduledAt: string;
  timezone: string;
  isRecurring: boolean;
  recurrenceFrequency: RecurrenceFrequency;
  recurrenceRule?: string | null;
  recurrenceEndsAt?: string | null;
}

// Mirrors the shape returned by GET /api/posts (Prisma post + its relations).
export interface PostDto {
  id: string;
  workspaceId: string;
  authorId: string;
  type: PostType;
  status: PostStatus;
  caption: string | null;
  altText: string | null;
  location: string | null;
  firstComment: string | null;
  media: PostMediaDto[];
  targets: PostTargetDto[];
  schedule: ScheduleDto | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface CreatePostInput {
  workspaceId: string;
  type: PostType;
  caption?: string;
  altText?: string;
  location?: string;
  firstComment?: string;
  mediaIds: string[];
  socialAccountIds: string[];
  scheduledAt?: string;
  timezone?: string;
  isRecurring?: boolean;
  recurrenceFrequency?: RecurrenceFrequency;
  recurrenceRule?: string;
  recurrenceEndsAt?: string;
}

// Mirrors GET /api/schedules — a Schedule row with its Post (and that post's
// media/targets) nested, as consumed by the calendar.
export interface CalendarScheduleDto {
  id: string;
  postId: string;
  scheduledAt: string;
  timezone: string;
  isRecurring: boolean;
  post: {
    id: string;
    type: PostType;
    status: PostStatus;
    caption: string | null;
    media: PostMediaDto[];
    targets: PostTargetDto[];
  };
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------

export const NOTIFICATION_TYPES = [
  'POST_PUBLISHED',
  'POST_FAILED',
  'ACCOUNT_EXPIRED',
  'TOKEN_EXPIRED',
  'SYSTEM',
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export interface NotificationDto {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// AI (Gemini)
// ---------------------------------------------------------------------------

export const AI_ACTIONS = [
  'GENERATE_CAPTION',
  'ADD_HASHTAGS',
  'REWRITE',
  'OPTIMIZE_FOR_PLATFORM',
  'GENERATE_IDEAS',
  'TONE_FUNNIER',
  'TONE_PROFESSIONAL',
  'SHORTEN',
  'ANALYZE_MEDIA',
] as const;

export type AiAction = (typeof AI_ACTIONS)[number];

export const AI_ACTION_LABELS: Record<AiAction, string> = {
  GENERATE_CAPTION: 'Générer une légende',
  ADD_HASHTAGS: 'Ajouter des hashtags',
  REWRITE: 'Réécrire ce texte',
  OPTIMIZE_FOR_PLATFORM: 'Optimiser pour ce réseau',
  GENERATE_IDEAS: 'Générer des idées de publication',
  TONE_FUNNIER: 'Légende plus drôle',
  TONE_PROFESSIONAL: 'Légende plus professionnelle',
  SHORTEN: 'Version plus courte',
  ANALYZE_MEDIA: "Analyser l'image",
};

export interface GenerateTextInput {
  workspaceId: string;
  action: AiAction;
  text?: string;
  topic?: string;
  platform?: SocialPlatform;
  // References an already-uploaded media by id (never a raw URL) — the
  // server resolves it to that media's own stored URL, scoped to
  // workspaceId, instead of trusting a client-supplied URL directly.
  mediaId?: string;
}

export interface GenerateTextOutput {
  result: string;
}
