import { Module } from '@nestjs/common';
import { SocialAccountsController } from './social-accounts.controller';
import { SocialAccountsService } from './social-accounts.service';
import { SocialAccountsRepository } from './social-accounts.repository';
import { WorkspacesModule } from '../workspaces/workspaces.module';
import { OAuthStateService } from './oauth/oauth-state.service';
import { OAuthProviderRegistry } from './oauth/oauth-provider.registry';
import { MetaOAuthProvider } from './oauth/meta-oauth.provider';
import { SnapchatOAuthProvider } from './oauth/snapchat-oauth.provider';

@Module({
  imports: [WorkspacesModule],
  controllers: [SocialAccountsController],
  providers: [
    SocialAccountsService,
    SocialAccountsRepository,
    OAuthStateService,
    OAuthProviderRegistry,
    MetaOAuthProvider,
    SnapchatOAuthProvider,
  ],
  exports: [SocialAccountsRepository],
})
export class SocialAccountsModule {}
