import { Injectable } from '@nestjs/common';
import type { Media, MediaType } from '@app/database';
import { PrismaService } from '../prisma/prisma.service';
import type { UpdateMediaDto } from './dto/update-media.dto';

export interface CreateMediaInput {
  workspaceId: string;
  uploadedById: string;
  type: MediaType;
  url: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  altText?: string;
  folder?: string;
}

@Injectable()
export class MediaRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(workspaceId: string, folder?: string): Promise<Media[]> {
    return this.prisma.client.media.findMany({
      where: { workspaceId, folder },
      include: { tags: { include: { tag: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  findByIdInWorkspace(id: string, workspaceId: string): Promise<Media | null> {
    return this.prisma.client.media.findFirst({ where: { id, workspaceId } });
  }

  create(data: CreateMediaInput): Promise<Media> {
    return this.prisma.client.media.create({ data });
  }

  update(id: string, dto: UpdateMediaDto): Promise<Media> {
    return this.prisma.client.media.update({ where: { id }, data: dto });
  }

  delete(id: string): Promise<Media> {
    return this.prisma.client.media.delete({ where: { id } });
  }
}
