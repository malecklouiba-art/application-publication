import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { PUBLISH_QUEUE_NAME, PublishQueueService } from './publish-queue.service';
import { PublishProcessor } from './publish.processor';
import { PublisherRegistry } from './publisher-registry';
import { MetaPublisher } from './publishers/meta-publisher';
import { SnapchatPublisher } from './publishers/snapchat-publisher';
import { RecurrenceService } from './recurrence/recurrence.service';

@Module({
  imports: [BullModule.registerQueue({ name: PUBLISH_QUEUE_NAME })],
  providers: [
    PublishQueueService,
    PublishProcessor,
    PublisherRegistry,
    MetaPublisher,
    SnapchatPublisher,
    RecurrenceService,
  ],
  exports: [PublishQueueService],
})
export class PublishModule {}
