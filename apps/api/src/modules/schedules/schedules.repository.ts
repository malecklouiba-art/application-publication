import { Injectable } from '@nestjs/common';
import type { Schedule } from '@app/database';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SchedulesRepository {
  constructor(private readonly prisma: PrismaService) {}

  listInRange(workspaceId: string, from?: Date, to?: Date) {
    return this.prisma.client.schedule.findMany({
      where: {
        workspaceId,
        scheduledAt: { gte: from, lte: to },
      },
      include: {
        post: {
          include: {
            media: { include: { media: true }, orderBy: { position: 'asc' } },
            targets: { include: { socialAccount: true } },
          },
        },
      },
      orderBy: { scheduledAt: 'asc' },
    });
  }

  // Scoped by workspaceId too, not just postId — otherwise any authenticated
  // member of *any* workspace could reschedule a post belonging to a
  // workspace they have no access to, just by guessing/enumerating postIds.
  findByPostId(postId: string, workspaceId: string): Promise<Schedule | null> {
    return this.prisma.client.schedule.findFirst({ where: { postId, workspaceId } });
  }

  reschedule(postId: string, scheduledAt: Date, timezone?: string): Promise<Schedule> {
    return this.prisma.client.schedule.update({
      where: { postId },
      data: { scheduledAt, timezone },
    });
  }
}
