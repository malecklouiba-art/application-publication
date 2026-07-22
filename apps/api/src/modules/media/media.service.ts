import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { Media, MediaType } from '@app/database';
import { MediaRepository } from './media.repository';
import { WorkspacesRepository } from '../workspaces/workspaces.repository';
import type { UpdateMediaDto } from './dto/update-media.dto';
import type { UploadMediaDto } from './dto/upload-media.dto';
import { MEDIA_STORAGE_DRIVER, type MediaStorageDriver } from './storage/media-storage.interface';

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

// NOTE (roadmap): S3-compatible storage, video/image compression and the
// full library UX (folders/tags/favorites browsing) ship in Phase 6. This
// module already stores and serves real files (local disk) so the Composer
// (Phase 4) has something real to attach — swapping in an S3
// MediaStorageDriver later doesn't change this service.
@Injectable()
export class MediaService {
  constructor(
    private readonly mediaRepository: MediaRepository,
    private readonly workspacesRepository: WorkspacesRepository,
    @Inject(MEDIA_STORAGE_DRIVER) private readonly storage: MediaStorageDriver,
  ) {}

  async upload(file: Express.Multer.File, userId: string, dto: UploadMediaDto): Promise<Media> {
    await this.assertWorkspaceAccess(dto.workspaceId, userId);

    const type = resolveMediaType(file.mimetype);
    if (!type) {
      throw new BadRequestException('Only image or video files can be uploaded');
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new BadRequestException('File exceeds the 25MB upload limit');
    }

    const stored = await this.storage.save(file.buffer, file.originalname, file.mimetype);

    return this.mediaRepository.create({
      workspaceId: dto.workspaceId,
      uploadedById: userId,
      type,
      url: stored.url,
      fileName: file.originalname,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      altText: dto.altText,
      folder: dto.folder,
    });
  }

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

function resolveMediaType(mimeType: string): MediaType | null {
  if (mimeType.startsWith('image/')) return 'IMAGE';
  if (mimeType.startsWith('video/')) return 'VIDEO';
  return null;
}
