import type { SocialPlatform } from '@app/database';

export interface ExchangedToken {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: Date;
  scope?: string;
}

// One connectable account discovered after OAuth (e.g. a Facebook Page, an
// Instagram Business account, a Snapchat ad account). A single OAuth
// round-trip can surface several of these.
export interface DiscoveredAccount {
  platform: SocialPlatform;
  externalAccountId: string;
  username: string;
  displayName?: string;
  avatarUrl?: string;
  accessToken: string;
  refreshToken?: string;
  expiresAt?: Date;
}

export interface OAuthProvider {
  getAuthorizationUrl(state: string): string;
  exchangeCode(code: string): Promise<ExchangedToken>;
  fetchAccounts(token: ExchangedToken): Promise<DiscoveredAccount[]>;
}

export class OAuthProviderError extends Error {}
