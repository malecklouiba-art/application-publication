import type { PostType } from './social-platform';
import type { SocialAccountDto } from './social-account';

export const POST_STATUSES = [
  'DRAFT',
  'SCHEDULED',
  'PUBLISHING',
  'PUBLISHED',
  'FAILED',
  'CANCELLED',
] as const;

export type PostStatus = (typeof POST_STATUSES)[number];

export interface MediaAssetDto {
  id: string;
  type: 'IMAGE' | 'VIDEO';
  url: string;
  thumbnailUrl?: string | null;
  altText?: string | null;
  width?: number | null;
  height?: number | null;
  durationSeconds?: number | null;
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

export interface ScheduleDto {
  id: string;
  scheduledAt: string;
  timezone: string;
  isRecurring: boolean;
  recurrenceFrequency: 'NONE' | 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'CUSTOM';
  recurrenceRule?: string | null;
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
}
