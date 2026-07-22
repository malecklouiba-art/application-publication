import type { SocialPlatform } from './social-platform';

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
