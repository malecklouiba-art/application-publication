import type { PostType, SocialPlatform } from './social-platform';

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

export interface PostTargetDto {
  id: string;
  socialAccountId: string;
  platform: SocialPlatform;
  captionOverride?: string | null;
  status: 'PENDING' | 'PUBLISHING' | 'PUBLISHED' | 'FAILED' | 'CANCELLED';
  errorMessage?: string | null;
}

export interface PostDto {
  id: string;
  workspaceId: string;
  type: PostType;
  status: PostStatus;
  caption: string | null;
  altText: string | null;
  location: string | null;
  firstComment: string | null;
  media: MediaAssetDto[];
  targets: PostTargetDto[];
  scheduledAt: string | null;
  createdAt: string;
  updatedAt: string;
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
