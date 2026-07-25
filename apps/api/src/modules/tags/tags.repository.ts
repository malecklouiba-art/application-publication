import { Injectable } from '@nestjs/common';
import type { Tag } from '@app/database';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TagsRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(workspaceId: string): Promise<Tag[]> {
    return this.prisma.client.tag.findMany({
      where: { workspaceId },
      orderBy: { name: 'asc' },
    });
  }

  findByName(workspaceId: string, name: string): Promise<Tag | null> {
    return this.prisma.client.tag.findUnique({
      where: { workspaceId_name: { workspaceId, name } },
    });
  }

  findByIdInWorkspace(id: string, workspaceId: string): Promise<Tag | null> {
    return this.prisma.client.tag.findFirst({ where: { id, workspaceId } });
  }

  countInWorkspace(ids: string[], workspaceId: string): Promise<number> {
    return this.prisma.client.tag.count({ where: { id: { in: ids }, workspaceId } });
  }

  create(workspaceId: string, name: string, color?: string): Promise<Tag> {
    return this.prisma.client.tag.create({ data: { workspaceId, name, color } });
  }

  delete(id: string): Promise<Tag> {
    return this.prisma.client.tag.delete({ where: { id } });
  }
}
