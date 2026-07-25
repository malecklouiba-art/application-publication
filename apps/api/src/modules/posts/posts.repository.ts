import { Injectable } from '@nestjs/common';
import type { Post, PostStatus, PostType, SocialPlatform } from '@app/database';
import { PrismaService } from '../prisma/prisma.service';
import type { CreatePostDto } from './dto/create-post.dto';
import type { UpdatePostDto } from './dto/update-post.dto';

const POST_INCLUDE = {
  media: { include: { media: true }, orderBy: { position: 'asc' as const } },
  targets: { include: { socialAccount: true } },
  schedule: true,
  tags: { include: { tag: true } },
};

export interface ListPostsFilters {
  status?: PostStatus;
  type?: PostType;
  platform?: SocialPlatform;
  from?: Date;
  to?: Date;
}

@Injectable()
export class PostsRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(authorId: string, dto: CreatePostDto): Promise<Post> {
    const status: PostStatus = dto.scheduledAt ? 'SCHEDULED' : 'DRAFT';

    return this.prisma.client.post.create({
      data: {
        workspaceId: dto.workspaceId,
        authorId,
        type: dto.type,
        status,
        caption: dto.caption,
        altText: dto.altText,
        location: dto.location,
        firstComment: dto.firstComment,
        media: {
          create: dto.mediaIds.map((mediaId, position) => ({ mediaId, position })),
        },
        targets: {
          create: dto.socialAccountIds.map((socialAccountId) => ({ socialAccountId })),
        },
        schedule: dto.scheduledAt
          ? {
              create: {
                workspaceId: dto.workspaceId,
                scheduledAt: new Date(dto.scheduledAt),
                timezone: dto.timezone ?? 'UTC',
                isRecurring: dto.isRecurring ?? false,
                recurrenceFrequency: dto.recurrenceFrequency ?? 'NONE',
                recurrenceRule: dto.recurrenceRule,
                recurrenceEndsAt: dto.recurrenceEndsAt ? new Date(dto.recurrenceEndsAt) : undefined,
              },
            }
          : undefined,
      },
      include: POST_INCLUDE,
    });
  }

  findByIdInWorkspace(id: string, workspaceId: string) {
    return this.prisma.client.post.findFirst({
      where: { id, workspaceId },
      include: POST_INCLUDE,
    });
  }

  list(workspaceId: string, filters: ListPostsFilters) {
    return this.prisma.client.post.findMany({
      where: {
        workspaceId,
        status: filters.status,
        type: filters.type,
        targets: filters.platform
          ? { some: { socialAccount: { platform: filters.platform } } }
          : undefined,
        schedule:
          filters.from || filters.to
            ? { scheduledAt: { gte: filters.from, lte: filters.to } }
            : undefined,
      },
      include: POST_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: string, workspaceId: string, dto: UpdatePostDto): Promise<Post> {
    return this.prisma.client.$transaction(async (tx) => {
      if (dto.mediaIds) {
        await tx.postMedia.deleteMany({ where: { postId: id } });
      }
      if (dto.socialAccountIds) {
        await tx.postTarget.deleteMany({ where: { postId: id } });
      }

      return tx.post.update({
        where: { id },
        data: {
          caption: dto.caption,
          altText: dto.altText,
          location: dto.location,
          firstComment: dto.firstComment,
          type: dto.type,
          status: dto.scheduledAt ? 'SCHEDULED' : undefined,
          media: dto.mediaIds
            ? { create: dto.mediaIds.map((mediaId, position) => ({ mediaId, position })) }
            : undefined,
          targets: dto.socialAccountIds
            ? { create: dto.socialAccountIds.map((socialAccountId) => ({ socialAccountId })) }
            : undefined,
          schedule: dto.scheduledAt
            ? {
                upsert: {
                  create: {
                    workspaceId,
                    scheduledAt: new Date(dto.scheduledAt),
                    timezone: dto.timezone ?? 'UTC',
                    isRecurring: dto.isRecurring ?? false,
                    recurrenceFrequency: dto.recurrenceFrequency ?? 'NONE',
                    recurrenceRule: dto.recurrenceRule,
                    recurrenceEndsAt: dto.recurrenceEndsAt ? new Date(dto.recurrenceEndsAt) : undefined,
                  },
                  update: {
                    scheduledAt: new Date(dto.scheduledAt),
                    timezone: dto.timezone ?? 'UTC',
                    isRecurring: dto.isRecurring ?? false,
                    recurrenceFrequency: dto.recurrenceFrequency ?? 'NONE',
                    recurrenceRule: dto.recurrenceRule,
                    recurrenceEndsAt: dto.recurrenceEndsAt ? new Date(dto.recurrenceEndsAt) : undefined,
                  },
                },
              }
            : undefined,
        },
        include: POST_INCLUDE,
      });
    });
  }

  delete(id: string): Promise<Post> {
    return this.prisma.client.post.delete({ where: { id } });
  }
}
