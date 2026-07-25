import { Injectable, NotFoundException } from '@nestjs/common';
import { PostsRepository } from './posts.repository';
import { WorkspacesRepository } from '../workspaces/workspaces.repository';
import { PublishQueueService } from '../publish/publish-queue.service';
import type { CreatePostDto } from './dto/create-post.dto';
import type { UpdatePostDto } from './dto/update-post.dto';
import type { ListPostsQueryDto } from './dto/list-posts-query.dto';

@Injectable()
export class PostsService {
  constructor(
    private readonly postsRepository: PostsRepository,
    private readonly workspacesRepository: WorkspacesRepository,
    private readonly publishQueue: PublishQueueService,
  ) {}

  async create(authorId: string, dto: CreatePostDto) {
    await this.assertWorkspaceAccess(dto.workspaceId, authorId);
    const post = await this.postsRepository.create(authorId, dto);
    if (dto.scheduledAt) {
      await this.publishQueue.schedule(post.id, new Date(dto.scheduledAt));
    }
    return post;
  }

  async list(userId: string, query: ListPostsQueryDto) {
    await this.assertWorkspaceAccess(query.workspaceId, userId);
    return this.postsRepository.list(query.workspaceId, {
      status: query.status,
      type: query.type,
      platform: query.platform,
      from: query.from ? new Date(query.from) : undefined,
      to: query.to ? new Date(query.to) : undefined,
    });
  }

  async getOne(id: string, workspaceId: string, userId: string) {
    await this.assertWorkspaceAccess(workspaceId, userId);
    const post = await this.postsRepository.findByIdInWorkspace(id, workspaceId);
    if (!post) {
      throw new NotFoundException('Post not found');
    }
    return post;
  }

  async update(id: string, workspaceId: string, userId: string, dto: UpdatePostDto) {
    await this.getOne(id, workspaceId, userId);
    const post = await this.postsRepository.update(id, workspaceId, dto);
    if (dto.scheduledAt) {
      await this.publishQueue.schedule(post.id, new Date(dto.scheduledAt));
    }
    return post;
  }

  async delete(id: string, workspaceId: string, userId: string) {
    await this.getOne(id, workspaceId, userId);
    await this.publishQueue.cancel(id);
    return this.postsRepository.delete(id);
  }

  // Clones a post's content into a fresh draft — no schedule, no recurrence,
  // no carried-over publish history — so the user lands on a blank slate to
  // adjust before scheduling it themselves ("reuse this campaign").
  async duplicate(id: string, workspaceId: string, userId: string) {
    const source = await this.getOne(id, workspaceId, userId);
    return this.postsRepository.create(userId, {
      workspaceId,
      type: source.type,
      caption: source.caption ?? undefined,
      altText: source.altText ?? undefined,
      location: source.location ?? undefined,
      firstComment: source.firstComment ?? undefined,
      mediaIds: source.media.map((item) => item.mediaId),
      socialAccountIds: source.targets.map((target) => target.socialAccountId),
    });
  }

  private async assertWorkspaceAccess(workspaceId: string, userId: string): Promise<void> {
    const workspace = await this.workspacesRepository.findByIdForUser(workspaceId, userId);
    if (!workspace) {
      throw new NotFoundException('Workspace not found');
    }
  }
}
