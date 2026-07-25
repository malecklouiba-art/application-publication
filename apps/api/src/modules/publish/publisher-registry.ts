import { Injectable } from '@nestjs/common';
import type { SocialPlatform } from '@app/database';
import type { Publisher } from './publishers/publisher.interface';
import { PublishError } from './publishers/publisher.interface';
import { MetaPublisher } from './publishers/meta-publisher';
import { SnapchatPublisher } from './publishers/snapchat-publisher';

@Injectable()
export class PublisherRegistry {
  constructor(
    private readonly meta: MetaPublisher,
    private readonly snapchat: SnapchatPublisher,
  ) {}

  get(platform: SocialPlatform): Publisher {
    switch (platform) {
      case 'INSTAGRAM':
      case 'FACEBOOK':
        return this.meta;
      case 'SNAPCHAT':
        return this.snapchat;
      default:
        throw new PublishError(`No publisher configured for platform ${platform}`);
    }
  }
}
