import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { MediaRepository, type ListMediaFilters, type MediaWithTags } from './media.repository';
import { WorkspacesRepository } from '../workspaces/workspaces.repository';
import { TagsRepository } from '../tags/tags.repository';
import { ImageProcessorService } from './processing/image-processor.service';
import { FileSignatureValidator } from './validation/file-signature.validator';
import type { UpdateMediaDto } from './dto/update-media.dto';
import type { UploadMediaDto } from './dto/upload-media.dto';
import { MEDIA_STORAGE_DRIVER, type MediaStorageDriver } from './storage/media-storage.interface';

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

// NOTE: video compression has no equivalent to sharp available in this
// environment (would require ffmpeg, which the sandbox's proxy blocks
// downloading — see docs/ARCHITECTURE.md). Videos are stored as uploaded;
// only images go through ImageProcessorService.
@Injectable()
export class MediaService {
  constructor(
    private readonly mediaRepository: MediaRepository,
    private readonly workspacesRepository: WorkspacesRepository,
    private readonly tagsRepository: TagsRepository,
    private readonly imageProcessor: ImageProcessorService,
    private readonly fileSignatureValidator: FileSignatureValidator,
    @Inject(MEDIA_STORAGE_DRIVER) private readonly storage: MediaStorageDriver,
  ) {}

  async upload(
    file: Express.Multer.File,
    userId: string,
    dto: UploadMediaDto,
  ): Promise<MediaWithTags> {
    await this.assertWorkspaceAccess(dto.workspaceId, userId);

    if (file.size > MAX_UPLOAD_BYTES) {
      throw new BadRequestException('File exceeds the 25MB upload limit');
    }

    // The detected mime type — sniffed from the file's actual bytes, not
    // the client-declared Content-Type — is what gets trusted and stored
    // from here on, closing off upload-type spoofing entirely.
    const { mimeType, type } = await this.fileSignatureValidator.detect(file.buffer);

    if (type === 'IMAGE') {
      const processed = await this.imageProcessor.process(file.buffer, mimeType);
      const [stored, thumbnail] = await Promise.all([
        this.storage.save(processed.buffer, file.originalname, processed.mimeType),
        this.storage.save(processed.thumbnailBuffer, `thumb-${file.originalname}`, 'image/webp'),
      ]);

      return this.mediaRepository.create({
        workspaceId: dto.workspaceId,
        uploadedById: userId,
        type,
        url: stored.url,
        thumbnailUrl: thumbnail.url,
        fileName: file.originalname,
        mimeType: processed.mimeType,
        sizeBytes: processed.buffer.length,
        width: processed.width,
        height: processed.height,
        altText: dto.altText,
        folder: dto.folder,
      });
    }

    const stored = await this.storage.save(file.buffer, file.originalname, mimeType);

    return this.mediaRepository.create({
      workspaceId: dto.workspaceId,
      uploadedById: userId,
      type,
      url: stored.url,
      fileName: file.originalname,
      mimeType,
      sizeBytes: file.size,
      altText: dto.altText,
      folder: dto.folder,
    });
  }

  async list(workspaceId: string, userId: string, filters: ListMediaFilters) {
    await this.assertWorkspaceAccess(workspaceId, userId);
    return this.mediaRepository.list(workspaceId, filters);
  }

  async listFolders(workspaceId: string, userId: string) {
    await this.assertWorkspaceAccess(workspaceId, userId);
    return this.mediaRepository.listFolders(workspaceId);
  }

  async update(id: string, workspaceId: string, userId: string, dto: UpdateMediaDto) {
    await this.assertWorkspaceAccess(workspaceId, userId);
    const media = await this.mediaRepository.findByIdInWorkspace(id, workspaceId);
    if (!media) {
      throw new NotFoundException('Media not found');
    }

    if (dto.tagIds && dto.tagIds.length > 0) {
      const matchingCount = await this.tagsRepository.countInWorkspace(dto.tagIds, workspaceId);
      if (matchingCount !== dto.tagIds.length) {
        throw new BadRequestException('One or more tags do not belong to this workspace');
      }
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
