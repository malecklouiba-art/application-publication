import { Module } from '@nestjs/common';
import { SocialAccountsController } from './social-accounts.controller';
import { SocialAccountsService } from './social-accounts.service';
import { SocialAccountsRepository } from './social-accounts.repository';
import { WorkspacesModule } from '../workspaces/workspaces.module';

@Module({
  imports: [WorkspacesModule],
  controllers: [SocialAccountsController],
  providers: [SocialAccountsService, SocialAccountsRepository],
  exports: [SocialAccountsRepository],
})
export class SocialAccountsModule {}
