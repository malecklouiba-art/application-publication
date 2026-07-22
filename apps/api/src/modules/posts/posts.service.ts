import { Injectable, NotFoundException } from '@nestjs/common';
import { PostsRepository } from './posts.repository';
import { WorkspacesRepository } from '../workspaces/workspaces.repository';
import type { CreatePostDto } from './dto/create-post.dto';
import type { UpdatePostDto } from './dto/update-post.dto';
import type { ListPostsQueryDto } from './dto/list-posts-query.dto';

@Injectable()
export class PostsService {
  constructor(
    private readonly postsRepository: PostsRepository,
    private readonly workspacesRepository: WorkspacesRepository,
  ) {}

  async create(authorId: string, dto: CreatePostDto) {
    await this.assertWorkspaceAccess(dto.workspaceId, authorId);
    return this.postsRepository.create(authorId, dto);
  }

  async list(userId: string, query: ListPostsQueryDto) {
    await this.assertWorkspaceAccess(query.workspaceId, userId);
    return this.postsRepository.list(query.workspaceId, {
      status: query.status,
      type: query.type,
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
    return this.postsRepository.update(id, dto);
  }

  async delete(id: string, workspaceId: string, userId: string) {
    await this.getOne(id, workspaceId, userId);
    return this.postsRepository.delete(id);
  }

  private async assertWorkspaceAccess(workspaceId: string, userId: string): Promise<void> {
    const workspace = await this.workspacesRepository.findByIdForUser(workspaceId, userId);
    if (!workspace) {
      throw new NotFoundException('Workspace not found');
    }
  }
}
