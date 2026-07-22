import { Injectable } from '@nestjs/common';
import type { Workspace, WorkspaceRole } from '@app/database';
import { PrismaService } from '../prisma/prisma.service';
import { slugify } from '../../common/utils/slugify';

@Injectable()
export class WorkspacesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(ownerId: string, name: string, timezone?: string): Promise<Workspace> {
    const slug = await this.generateUniqueSlug(name);
    return this.prisma.client.workspace.create({
      data: {
        name,
        slug,
        timezone: timezone ?? 'UTC',
        members: { create: { userId: ownerId, role: 'OWNER', joinedAt: new Date() } },
        settings: { create: {} },
      },
    });
  }

  findByIdForUser(id: string, userId: string): Promise<Workspace | null> {
    return this.prisma.client.workspace.findFirst({
      where: { id, members: { some: { userId } } },
    });
  }

  listForUser(userId: string): Promise<Workspace[]> {
    return this.prisma.client.workspace.findMany({
      where: { members: { some: { userId } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  listMembers(workspaceId: string) {
    return this.prisma.client.workspaceMember.findMany({
      where: { workspaceId },
      include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } },
    });
  }

  inviteMember(workspaceId: string, userId: string, role: WorkspaceRole) {
    return this.prisma.client.workspaceMember.upsert({
      where: { workspaceId_userId: { workspaceId, userId } },
      update: { role },
      create: { workspaceId, userId, role },
    });
  }

  private async generateUniqueSlug(name: string): Promise<string> {
    const base = slugify(name);
    let slug = base;
    let attempt = 1;
    while (await this.prisma.client.workspace.findUnique({ where: { slug } })) {
      slug = `${base}-${attempt++}`;
    }
    return slug;
  }
}
