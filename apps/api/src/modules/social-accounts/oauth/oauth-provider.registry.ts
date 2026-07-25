import { Injectable } from '@nestjs/common';
import { MetaOAuthProvider } from './meta-oauth.provider';
import { SnapchatOAuthProvider } from './snapchat-oauth.provider';
import type { OAuthProvider } from './oauth-provider.interface';

export type OAuthProviderGroup = 'meta' | 'snapchat';
export type ConnectablePlatform = 'instagram' | 'facebook' | 'snapchat';

// Instagram and Facebook share a single Meta App / OAuth round-trip: whichever
// button the user clicks, the callback and redirect_uri are keyed by provider
// group, not by the individual platform.
@Injectable()
export class OAuthProviderRegistry {
  constructor(
    private readonly meta: MetaOAuthProvider,
    private readonly snapchat: SnapchatOAuthProvider,
  ) {}

  resolveGroup(platform: ConnectablePlatform): OAuthProviderGroup {
    return platform === 'snapchat' ? 'snapchat' : 'meta';
  }

  get(group: OAuthProviderGroup): OAuthProvider {
    return group === 'snapchat' ? this.snapchat : this.meta;
  }
}
