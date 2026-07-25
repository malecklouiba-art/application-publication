import { Module } from '@nestjs/common';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';
import { PostsRepository } from './posts.repository';
import { WorkspacesModule } from '../workspaces/workspaces.module';
import { PublishModule } from '../publish/publish.module';

@Module({
  imports: [WorkspacesModule, PublishModule],
  controllers: [PostsController],
  providers: [PostsService, PostsRepository],
  exports: [PostsRepository],
})
export class PostsModule {}
