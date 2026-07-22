import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  Param,
  Query,
  Redirect,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { SocialAccountsService } from './social-accounts.service';
import type { ConnectablePlatform, OAuthProviderGroup } from './oauth/oauth-provider.registry';
import { OAuthProviderError } from './oauth/oauth-provider.interface';

const CONNECTABLE_PLATFORMS: ConnectablePlatform[] = ['instagram', 'facebook', 'snapchat'];
const PROVIDER_GROUPS: OAuthProviderGroup[] = ['meta', 'snapchat'];

@Controller('social-accounts')
export class SocialAccountsController {
  constructor(
    private readonly socialAccountsService: SocialAccountsService,
    private readonly config: ConfigService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  list(@Query('workspaceId') workspaceId: string, @CurrentUser() user: AuthenticatedUser) {
    return this.socialAccountsService.list(workspaceId, user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  disconnect(
    @Param('id') id: string,
    @Query('workspaceId') workspaceId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.socialAccountsService.disconnect(id, workspaceId, user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('connect/:platform')
  async connect(
    @Param('platform') platform: string,
    @Query('workspaceId') workspaceId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    if (!CONNECTABLE_PLATFORMS.includes(platform as ConnectablePlatform)) {
      throw new BadRequestException(`Unsupported platform: ${platform}`);
    }

    const url = await this.socialAccountsService.getAuthorizationUrl(
      workspaceId,
      user.id,
      platform as ConnectablePlatform,
    );
    return { url };
  }

  // No JwtAuthGuard: Meta/Snapchat redirect the user's browser here directly,
  // with no Authorization header. Trust instead comes from the signed state.
  @Get('callback/:group')
  @Redirect()
  async callback(
    @Param('group') group: string,
    @Query('code') code: string,
    @Query('state') state: string,
  ) {
    const webUrl = this.config.get<string>('webUrl', 'http://localhost:3000');

    if (!PROVIDER_GROUPS.includes(group as OAuthProviderGroup)) {
      return { url: `${webUrl}/accounts?error=unsupported_provider` };
    }

    try {
      const workspaceId = await this.socialAccountsService.handleCallback(
        group as OAuthProviderGroup,
        code,
        state,
      );
      return { url: `${webUrl}/accounts?connected=1&workspaceId=${workspaceId}` };
    } catch (error) {
      const reason = error instanceof OAuthProviderError ? 'provider_error' : 'invalid_state';
      return { url: `${webUrl}/accounts?error=${reason}` };
    }
  }
}
