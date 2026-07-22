import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { DiscoveredAccount, ExchangedToken, OAuthProvider } from './oauth-provider.interface';
import { OAuthProviderError } from './oauth-provider.interface';

const GRAPH_API_VERSION = 'v21.0';
const GRAPH_BASE = `https://graph.facebook.com/${GRAPH_API_VERSION}`;

// Facebook Pages and Instagram Business accounts are connected through a
// single Meta App (Facebook Login for Business): one OAuth round-trip
// surfaces both. Instagram Graph API calls are authenticated with the
// linked Page's access token — Instagram accounts don't get their own.
const REQUIRED_SCOPES = [
  'pages_show_list',
  'pages_read_engagement',
  'pages_manage_posts',
  'pages_manage_metadata',
  'instagram_basic',
  'instagram_content_publish',
  'business_management',
];

interface MetaTokenResponse {
  access_token: string;
  token_type?: string;
  expires_in?: number;
}

interface MetaInstagramAccount {
  id: string;
  username: string;
  name?: string;
  profile_picture_url?: string;
}

interface MetaPage {
  id: string;
  name: string;
  access_token: string;
  picture?: { data?: { url?: string } };
  instagram_business_account?: MetaInstagramAccount;
}

@Injectable()
export class MetaOAuthProvider implements OAuthProvider {
  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly redirectUri: string;

  constructor(config: ConfigService) {
    this.clientId = config.getOrThrow<string>('oauth.meta.clientId');
    this.clientSecret = config.getOrThrow<string>('oauth.meta.clientSecret');
    this.redirectUri = config.getOrThrow<string>('oauth.meta.redirectUri');
  }

  getAuthorizationUrl(state: string): string {
    const url = new URL(`https://www.facebook.com/${GRAPH_API_VERSION}/dialog/oauth`);
    url.searchParams.set('client_id', this.clientId);
    url.searchParams.set('redirect_uri', this.redirectUri);
    url.searchParams.set('state', state);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', REQUIRED_SCOPES.join(','));
    return url.toString();
  }

  async exchangeCode(code: string): Promise<ExchangedToken> {
    const shortLived = await this.getJson<MetaTokenResponse>(`${GRAPH_BASE}/oauth/access_token`, {
      client_id: this.clientId,
      client_secret: this.clientSecret,
      redirect_uri: this.redirectUri,
      code,
    });

    // Exchange for a long-lived user token (~60 days) so connected accounts
    // don't need re-authorization every hour.
    const longLived = await this.getJson<MetaTokenResponse>(`${GRAPH_BASE}/oauth/access_token`, {
      grant_type: 'fb_exchange_token',
      client_id: this.clientId,
      client_secret: this.clientSecret,
      fb_exchange_token: shortLived.access_token,
    });

    return {
      accessToken: longLived.access_token,
      expiresAt: longLived.expires_in
        ? new Date(Date.now() + longLived.expires_in * 1000)
        : undefined,
    };
  }

  async fetchAccounts(token: ExchangedToken): Promise<DiscoveredAccount[]> {
    const { data: pages } = await this.getJson<{ data: MetaPage[] }>(`${GRAPH_BASE}/me/accounts`, {
      access_token: token.accessToken,
      fields:
        'id,name,access_token,picture{url},instagram_business_account{id,username,name,profile_picture_url}',
    });

    const accounts: DiscoveredAccount[] = [];

    for (const page of pages) {
      accounts.push({
        platform: 'FACEBOOK',
        externalAccountId: page.id,
        username: page.name,
        displayName: page.name,
        avatarUrl: page.picture?.data?.url,
        accessToken: page.access_token,
      });

      const instagram = page.instagram_business_account;
      if (instagram) {
        accounts.push({
          platform: 'INSTAGRAM',
          externalAccountId: instagram.id,
          username: instagram.username,
          displayName: instagram.name ?? instagram.username,
          avatarUrl: instagram.profile_picture_url,
          accessToken: page.access_token,
        });
      }
    }

    return accounts;
  }

  private async getJson<T>(baseUrl: string, params: Record<string, string>): Promise<T> {
    const url = new URL(baseUrl);
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }

    const response = await fetch(url);
    if (!response.ok) {
      const body = await response.text();
      throw new OAuthProviderError(`Meta Graph API error (${response.status}): ${body}`);
    }

    return (await response.json()) as T;
  }
}
