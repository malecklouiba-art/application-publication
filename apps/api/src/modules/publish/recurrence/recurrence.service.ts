import { Injectable, Logger } from '@nestjs/common';
import type { Post, PostMedia, PostTarget, Schedule } from '@app/database';
import { PrismaService } from '../../prisma/prisma.service';
import { PublishQueueService } from '../publish-queue.service';
import { nextOccurrenceDate } from './recurrence.util';

export type RecurringPost = Post & {
  media: PostMedia[];
  targets: PostTarget[];
  schedule: Schedule | null;
};

// Chains a recurring post to its next occurrence. Lives inside PublishModule
// (rather than its own module) because it's the direct continuation of a
// publish attempt and needs PublishQueueService — a separate module here
// would import PublishModule (for the queue) while PublishModule would need
// to import it back (for PublishProcessor), a circular dependency for no
// real architectural benefit. It talks to Prisma directly instead of going
// through PostsRepository/PostsService, same as PublishProcessor already
// does — this runs in a trusted background-job context, not behind an HTTP
// workspace-membership check.
@Injectable()
export class RecurrenceService {
  private readonly logger = new Logger(RecurrenceService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly publishQueue: PublishQueueService,
  ) {}

  async scheduleNext(post: RecurringPost): Promise<void> {
    const schedule = post.schedule;
    if (!schedule?.isRecurring) return;

    const next = nextOccurrenceDate(
      schedule.scheduledAt,
      schedule.recurrenceFrequency,
      schedule.recurrenceRule,
    );
    if (!next) return;
    if (schedule.recurrenceEndsAt && next > schedule.recurrenceEndsAt) return;

    const created = await this.prisma.client.post.create({
      data: {
        workspaceId: post.workspaceId,
        authorId: post.authorId,
        type: post.type,
        status: 'SCHEDULED',
        caption: post.caption,
        altText: post.altText,
        location: post.location,
        firstComment: post.firstComment,
        media: {
          create: post.media.map((item) => ({ mediaId: item.mediaId, position: item.position })),
        },
        targets: {
          create: post.targets.map((target) => ({
            socialAccountId: target.socialAccountId,
            captionOverride: target.captionOverride,
          })),
        },
        schedule: {
          create: {
            workspaceId: post.workspaceId,
            scheduledAt: next,
            timezone: schedule.timezone,
            isRecurring: true,
            recurrenceFrequency: schedule.recurrenceFrequency,
            recurrenceRule: schedule.recurrenceRule,
            recurrenceEndsAt: schedule.recurrenceEndsAt,
          },
        },
      },
    });

    await this.publishQueue.schedule(created.id, next);
    this.logger.log(
      `Scheduled next occurrence of recurring post ${post.id} -> ${created.id} at ${next.toISOString()}`,
    );
  }
}
