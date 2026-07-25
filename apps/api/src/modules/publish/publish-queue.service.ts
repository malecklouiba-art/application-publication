import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

export interface PublishJobData {
  postId: string;
}

export const PUBLISH_QUEUE_NAME = 'post-publish';

@Injectable()
export class PublishQueueService {
  constructor(@InjectQueue(PUBLISH_QUEUE_NAME) private readonly queue: Queue<PublishJobData>) {}

  async schedule(postId: string, scheduledAt: Date): Promise<void> {
    await this.cancel(postId);
    const delay = Math.max(0, scheduledAt.getTime() - Date.now());
    await this.queue.add(
      'publish',
      { postId },
      { jobId: postId, delay, removeOnComplete: true, removeOnFail: 100 },
    );
  }

  async cancel(postId: string): Promise<void> {
    const job = await this.queue.getJob(postId);
    if (job) {
      await job.remove().catch(() => undefined);
    }
  }
}
