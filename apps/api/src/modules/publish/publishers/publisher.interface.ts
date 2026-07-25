import type { Post, PostMedia, SocialAccount, Media } from '@app/database';

export class PublishError extends Error {}

export interface PublishTargetContext {
  post: Post & { media: (PostMedia & { media: Media })[] };
  account: SocialAccount;
  accessToken: string;
  captionOverride: string | null;
}

export interface PublishResult {
  externalPostId: string;
}

export interface Publisher {
  publish(context: PublishTargetContext): Promise<PublishResult>;
}
