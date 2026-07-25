import { Injectable } from '@nestjs/common';
import type { Publisher, PublishResult, PublishTargetContext } from './publisher.interface';
import { PublishError } from './publisher.interface';

// See MetaOAuthProvider's sibling note: Snapchat has no generally-available
// public API for organic content publishing (only the Marketing/Ads API,
// which this app connects to in Phase 3). Rather than fake a success, targets
// on this platform fail clearly until Snap partner access is obtained.
@Injectable()
export class SnapchatPublisher implements Publisher {
  publish(_context: PublishTargetContext): Promise<PublishResult> {
    throw new PublishError(
      "La publication organique Snapchat nécessite un accès partenaire Snap non disponible publiquement — voir docs/ARCHITECTURE.md.",
    );
  }
}
