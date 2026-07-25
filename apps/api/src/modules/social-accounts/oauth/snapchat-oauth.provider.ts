import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { DiscoveredAccount, ExchangedToken, OAuthProvider } from './oauth-provider.interface';
import { OAuthProviderError } from './oauth-provider.interface';

const AUTHORIZE_URL = 'https://accounts.snapchat.com/login/oauth2/authorize';
const TOKEN_URL = 'https://accounts.snapchat.com/login/oauth2/access_token';
const ADS_API_BASE = 'https://adsapi.snapchat.com/v1';

// NOTE: Snapchat's public API surface is the Marketing/Ads API. Unlike Meta's
// Graph API, organic "Stories" publishing has no generally-available public
// endpoint — it requires Snap partner approval. This provider wires up the
// real OAuth handshake and surfaces the organization's ad accounts as
// connectable accounts; actual publish support (Phase 4/5) is gated on that
// partner access and will need revisiting once/if it's granted.
const SCOPE = 'snapchat-marketing-api';

interface SnapchatTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  token_type?: string;
}

interface SnapchatOrganization {
  id: string;
  name: string;
}

interface SnapchatAdAccount {
  id: string;
  name: string;
}

@Injectable()
export class SnapchatOAuthProvider implements OAuthProvider {
  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly redirectUri: string;

  constructor(config: ConfigService) {
    this.clientId = config.getOrThrow<string>('oauth.snapchat.clientId');
    this.clientSecret = config.getOrThrow<string>('oauth.snapchat.clientSecret');
    this.redirectUri = config.getOrThrow<string>('oauth.snapchat.redirectUri');
  }

  getAuthorizationUrl(state: string): string {
    const url = new URL(AUTHORIZE_URL);
    url.searchParams.set('client_id', this.clientId);
    url.searchParams.set('redirect_uri', this.redirectUri);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', SCOPE);
    url.searchParams.set('state', state);
    return url.toString();
  }

  async exchangeCode(code: string): Promise<ExchangedToken> {
    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: this.clientId,
      client_secret: this.clientSecret,
      redirect_uri: this.redirectUri,
      code,
    });

    const response = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });

    if (!response.ok) {
      throw new OAuthProviderError(
        `Snapchat token exchange failed (${response.status}): ${await response.text()}`,
      );
    }

    const token = (await response.json()) as SnapchatTokenResponse;
    return {
      accessToken: token.access_token,
      refreshToken: token.refresh_token,
      expiresAt: token.expires_in ? new Date(Date.now() + token.expires_in * 1000) : undefined,
    };
  }

  async fetchAccounts(token: ExchangedToken): Promise<DiscoveredAccount[]> {
    const { organizations } = await this.getJson<{
      organizations: { organization: SnapchatOrganization }[];
    }>(`${ADS_API_BASE}/me/organizations`, token.accessToken);

    const accounts: DiscoveredAccount[] = [];

    for (const { organization } of organizations) {
      const { adaccounts } = await this.getJson<{ adaccounts: { adaccount: SnapchatAdAccount }[] }>(
        `${ADS_API_BASE}/organizations/${organization.id}/adaccounts`,
        token.accessToken,
      );

      for (const { adaccount } of adaccounts) {
        accounts.push({
          platform: 'SNAPCHAT',
          externalAccountId: adaccount.id,
          username: adaccount.name,
          displayName: `${organization.name} — ${adaccount.name}`,
          accessToken: token.accessToken,
          refreshToken: token.refreshToken,
          expiresAt: token.expiresAt,
        });
      }
    }

    return accounts;
  }

  private async getJson<T>(url: string, accessToken: string): Promise<T> {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!response.ok) {
      throw new OAuthProviderError(
        `Snapchat Ads API error (${response.status}): ${await response.text()}`,
      );
    }

    return (await response.json()) as T;
  }
}
