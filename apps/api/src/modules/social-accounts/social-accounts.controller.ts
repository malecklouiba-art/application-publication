import { Controller, Delete, Get, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { SocialAccountsService } from './social-accounts.service';

@UseGuards(JwtAuthGuard)
@Controller('social-accounts')
export class SocialAccountsController {
  constructor(private readonly socialAccountsService: SocialAccountsService) {}

  @Get()
  list(@Query('workspaceId') workspaceId: string, @CurrentUser() user: AuthenticatedUser) {
    return this.socialAccountsService.list(workspaceId, user.id);
  }

  @Delete(':id')
  disconnect(
    @Param('id') id: string,
    @Query('workspaceId') workspaceId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.socialAccountsService.disconnect(id, workspaceId, user.id);
  }
}
