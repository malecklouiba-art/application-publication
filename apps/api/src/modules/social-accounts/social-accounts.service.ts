import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { SocialAccount } from '@app/database';
import { SocialAccountsRepository } from './social-accounts.repository';
import { WorkspacesRepository } from '../workspaces/workspaces.repository';
import { OAuthStateService } from './oauth/oauth-state.service';
import { OAuthProviderRegistry, type ConnectablePlatform } from './oauth/oauth-provider.registry';
import { OAuthProviderError } from './oauth/oauth-provider.interface';
import { encryptToken } from '../../common/crypto/token-cipher';

@Injectable()
export class SocialAccountsService {
  private readonly logger = new Logger(SocialAccountsService.name);
  private readonly tokenEncryptionKey: string;

  constructor(
    private readonly socialAccountsRepository: SocialAccountsRepository,
    private readonly workspacesRepository: WorkspacesRepository,
    private readonly oauthState: OAuthStateService,
    private readonly providers: OAuthProviderRegistry,
    config: ConfigService,
  ) {
    this.tokenEncryptionKey = config.getOrThrow<string>('oauth.tokenEncryptionKey');
  }

  async list(workspaceId: string, userId: string): Promise<SocialAccount[]> {
    await this.assertWorkspaceAccess(workspaceId, userId);
    return this.socialAccountsRepository.listByWorkspace(workspaceId);
  }

  async disconnect(id: string, workspaceId: string, userId: string): Promise<SocialAccount> {
    await this.assertWorkspaceAccess(workspaceId, userId);
    const account = await this.socialAccountsRepository.findByIdInWorkspace(id, workspaceId);
    if (!account) {
      throw new NotFoundException('Social account not found');
    }
    return this.socialAccountsRepository.delete(id);
  }

  async getAuthorizationUrl(
    workspaceId: string,
    userId: string,
    platform: ConnectablePlatform,
  ): Promise<string> {
    await this.assertWorkspaceAccess(workspaceId, userId);

    const group = this.providers.resolveGroup(platform);
    const provider = this.providers.get(group);
    const socialPlatform = platform.toUpperCase() as Uppercase<ConnectablePlatform>;
    const state = this.oauthState.sign({ workspaceId, userId, platform: socialPlatform });

    return provider.getAuthorizationUrl(state);
  }

  // Exchanges the OAuth code, discovers connectable accounts and persists
  // them with encrypted tokens. Returns the workspaceId the caller should be
  // redirected back to.
  async handleCallback(group: 'meta' | 'snapchat', code: string, state: string): Promise<string> {
    const payload = this.oauthState.verify(state);
    const provider = this.providers.get(group);

    try {
      const token = await provider.exchangeCode(code);
      const accounts = await provider.fetchAccounts(token);

      for (const account of accounts) {
        await this.socialAccountsRepository.upsertFromDiscovery(
          payload.workspaceId,
          payload.userId,
          account,
          encryptToken(account.accessToken, this.tokenEncryptionKey),
          account.refreshToken ? encryptToken(account.refreshToken, this.tokenEncryptionKey) : null,
        );
      }

      return payload.workspaceId;
    } catch (error) {
      if (error instanceof OAuthProviderError) {
        this.logger.error(`OAuth callback failed for ${group}: ${error.message}`);
      }
      throw error;
    }
  }

  private async assertWorkspaceAccess(workspaceId: string, userId: string): Promise<void> {
    const workspace = await this.workspacesRepository.findByIdForUser(workspaceId, userId);
    if (!workspace) {
      throw new NotFoundException('Workspace not found');
    }
  }
}
