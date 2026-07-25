import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Job } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { PublisherRegistry } from './publisher-registry';
import { PublishError } from './publishers/publisher.interface';
import { decryptToken } from '../../common/crypto/token-cipher';
import { PUBLISH_QUEUE_NAME, type PublishJobData } from './publish-queue.service';
import { RecurrenceService } from './recurrence/recurrence.service';

const POST_WITH_TARGETS_INCLUDE = {
  media: { include: { media: true }, orderBy: { position: 'asc' as const } },
  targets: {
    include: { socialAccount: { include: { oauthToken: true } } },
  },
  schedule: true,
};

@Processor(PUBLISH_QUEUE_NAME)
export class PublishProcessor extends WorkerHost {
  private readonly logger = new Logger(PublishProcessor.name);
  private readonly tokenEncryptionKey: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly publishers: PublisherRegistry,
    private readonly recurrenceService: RecurrenceService,
    config: ConfigService,
  ) {
    super();
    this.tokenEncryptionKey = config.getOrThrow<string>('oauth.tokenEncryptionKey');
  }

  async process(job: Job<PublishJobData>): Promise<void> {
    const post = await this.prisma.client.post.findUnique({
      where: { id: job.data.postId },
      include: POST_WITH_TARGETS_INCLUDE,
    });

    if (!post || post.status !== 'SCHEDULED') {
      return;
    }

    await this.prisma.client.post.update({
      where: { id: post.id },
      data: { status: 'PUBLISHING' },
    });

    let allSucceeded = true;
    let anySucceeded = false;

    for (const target of post.targets) {
      if (target.status !== 'PENDING') continue;

      await this.prisma.client.postTarget.update({
        where: { id: target.id },
        data: { status: 'PUBLISHING' },
      });

      try {
        const oauthToken = target.socialAccount.oauthToken;
        if (!oauthToken) {
          throw new PublishError('No OAuth token stored for this account — reconnect it.');
        }

        const accessToken = decryptToken(oauthToken.accessTokenEncrypted, this.tokenEncryptionKey);
        const publisher = this.publishers.get(target.socialAccount.platform);
        const result = await publisher.publish({
          post,
          account: target.socialAccount,
          accessToken,
          captionOverride: target.captionOverride,
        });

        await this.prisma.client.postTarget.update({
          where: { id: target.id },
          data: { status: 'PUBLISHED', externalPostId: result.externalPostId, publishedAt: new Date() },
        });
        anySucceeded = true;
      } catch (error) {
        allSucceeded = false;
        const message = error instanceof Error ? error.message : 'Unknown publishing error';
        this.logger.error(`Failed to publish post ${post.id} to ${target.socialAccountId}: ${message}`);
        await this.prisma.client.postTarget.update({
          where: { id: target.id },
          data: { status: 'FAILED', errorMessage: message },
        });
      }
    }

    await this.prisma.client.post.update({
      where: { id: post.id },
      data: {
        status: anySucceeded ? 'PUBLISHED' : 'FAILED',
        publishedAt: anySucceeded ? new Date() : undefined,
      },
    });

    await this.prisma.client.notification.create({
      data: {
        userId: post.authorId,
        workspaceId: post.workspaceId,
        type: anySucceeded ? 'POST_PUBLISHED' : 'POST_FAILED',
        title: anySucceeded ? 'Publication réussie' : 'Échec de publication',
        message: allSucceeded
          ? 'Votre publication a été partagée avec succès.'
          : anySucceeded
            ? "Publiée sur certains réseaux seulement — consultez la file d'attente pour le détail des échecs."
            : "Aucune cible n'a pu être publiée. Consultez la file d'attente pour le détail.",
        relatedPostId: post.id,
      },
    });

    // Chains to the next occurrence regardless of this attempt's outcome —
    // a single failed run (e.g. an expired token) shouldn't silently end an
    // otherwise-healthy recurring series.
    if (post.schedule?.isRecurring) {
      await this.recurrenceService.scheduleNext(post);
    }
  }
}
