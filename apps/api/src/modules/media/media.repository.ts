import { Injectable } from '@nestjs/common';
import type { Media, MediaType, Tag } from '@app/database';
import { PrismaService } from '../prisma/prisma.service';
import type { UpdateMediaDto } from './dto/update-media.dto';

export interface CreateMediaInput {
  workspaceId: string;
  uploadedById: string;
  type: MediaType;
  url: string;
  thumbnailUrl?: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  altText?: string;
  folder?: string;
}

export interface ListMediaFilters {
  folder?: string;
  search?: string;
  favorite?: boolean;
  tagId?: string;
}

export type MediaWithTags = Media & { tags: Tag[] };

const TAGS_INCLUDE = { tags: { include: { tag: true } } };

// Prisma's `tags` include returns the join rows (`{ mediaId, tagId, tag }[]`)
// — flattened here to `Tag[]` so callers (and the frontend's MediaAssetDto)
// see the tags directly, without leaking the join table's shape.
function flattenTags<T extends { tags: { tag: Tag }[] }>(row: T): Omit<T, 'tags'> & { tags: Tag[] } {
  return { ...row, tags: row.tags.map((entry) => entry.tag) };
}

@Injectable()
export class MediaRepository {
  constructor(private readonly prisma: PrismaService) {}

  async list(workspaceId: string, filters: ListMediaFilters): Promise<MediaWithTags[]> {
    const rows = await this.prisma.client.media.findMany({
      where: {
        workspaceId,
        folder: filters.folder,
        isFavorite: filters.favorite ? true : undefined,
        tags: filters.tagId ? { some: { tagId: filters.tagId } } : undefined,
        OR: filters.search
          ? [
              { fileName: { contains: filters.search, mode: 'insensitive' } },
              { altText: { contains: filters.search, mode: 'insensitive' } },
            ]
          : undefined,
      },
      include: TAGS_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(flattenTags);
  }

  async listFolders(workspaceId: string): Promise<string[]> {
    const rows = await this.prisma.client.media.findMany({
      where: { workspaceId, folder: { not: null } },
      select: { folder: true },
      distinct: ['folder'],
      orderBy: { folder: 'asc' },
    });
    return rows.map((row) => row.folder as string);
  }

  findByIdInWorkspace(id: string, workspaceId: string): Promise<Media | null> {
    return this.prisma.client.media.findFirst({ where: { id, workspaceId } });
  }

  async create(data: CreateMediaInput): Promise<MediaWithTags> {
    const row = await this.prisma.client.media.create({ data, include: TAGS_INCLUDE });
    return flattenTags(row);
  }

  async update(id: string, dto: UpdateMediaDto): Promise<MediaWithTags> {
    const { tagIds, ...scalarFields } = dto;
    const row = await this.prisma.client.media.update({
      where: { id },
      data: {
        ...scalarFields,
        ...(tagIds && {
          tags: { deleteMany: {}, create: tagIds.map((tagId) => ({ tagId })) },
        }),
      },
      include: TAGS_INCLUDE,
    });
    return flattenTags(row);
  }

  delete(id: string): Promise<Media> {
    return this.prisma.client.media.delete({ where: { id } });
  }
}
