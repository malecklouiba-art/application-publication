import { Injectable, NotFoundException } from '@nestjs/common';
import { MediaRepository } from './media.repository';
import { WorkspacesRepository } from '../workspaces/workspaces.repository';
import type { UpdateMediaDto } from './dto/update-media.dto';

// NOTE (roadmap): file upload (S3-compatible storage + video/image
// compression pipeline) ships in Phase 6. This module manages metadata for
// already-uploaded assets.
@Injectable()
export class MediaService {
  constructor(
    private readonly mediaRepository: MediaRepository,
    private readonly workspacesRepository: WorkspacesRepository,
  ) {}

  async list(workspaceId: string, userId: string, folder?: string) {
    await this.assertWorkspaceAccess(workspaceId, userId);
    return this.mediaRepository.list(workspaceId, folder);
  }

  async update(id: string, workspaceId: string, userId: string, dto: UpdateMediaDto) {
    await this.assertWorkspaceAccess(workspaceId, userId);
    const media = await this.mediaRepository.findByIdInWorkspace(id, workspaceId);
    if (!media) {
      throw new NotFoundException('Media not found');
    }
    return this.mediaRepository.update(id, dto);
  }

  async delete(id: string, workspaceId: string, userId: string) {
    await this.assertWorkspaceAccess(workspaceId, userId);
    const media = await this.mediaRepository.findByIdInWorkspace(id, workspaceId);
    if (!media) {
      throw new NotFoundException('Media not found');
    }
    return this.mediaRepository.delete(id);
  }

  private async assertWorkspaceAccess(workspaceId: string, userId: string): Promise<void> {
    const workspace = await this.workspacesRepository.findByIdForUser(workspaceId, userId);
    if (!workspace) {
      throw new NotFoundException('Workspace not found');
    }
  }
}
