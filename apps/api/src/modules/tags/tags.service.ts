import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { TagsRepository } from './tags.repository';
import { WorkspacesRepository } from '../workspaces/workspaces.repository';
import type { CreateTagDto } from './dto/create-tag.dto';

@Injectable()
export class TagsService {
  constructor(
    private readonly tagsRepository: TagsRepository,
    private readonly workspacesRepository: WorkspacesRepository,
  ) {}

  async list(workspaceId: string, userId: string) {
    await this.assertWorkspaceAccess(workspaceId, userId);
    return this.tagsRepository.list(workspaceId);
  }

  async create(userId: string, dto: CreateTagDto) {
    await this.assertWorkspaceAccess(dto.workspaceId, userId);

    const existing = await this.tagsRepository.findByName(dto.workspaceId, dto.name);
    if (existing) {
      throw new ConflictException('A tag with this name already exists');
    }

    return this.tagsRepository.create(dto.workspaceId, dto.name, dto.color);
  }

  async delete(id: string, workspaceId: string, userId: string) {
    await this.assertWorkspaceAccess(workspaceId, userId);

    const tag = await this.tagsRepository.findByIdInWorkspace(id, workspaceId);
    if (!tag) {
      throw new NotFoundException('Tag not found');
    }

    return this.tagsRepository.delete(id);
  }

  private async assertWorkspaceAccess(workspaceId: string, userId: string): Promise<void> {
    const workspace = await this.workspacesRepository.findByIdForUser(workspaceId, userId);
    if (!workspace) {
      throw new NotFoundException('Workspace not found');
    }
  }
}
