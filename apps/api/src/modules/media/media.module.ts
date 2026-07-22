import { Module } from '@nestjs/common';
import { MediaController } from './media.controller';
import { MediaService } from './media.service';
import { MediaRepository } from './media.repository';
import { WorkspacesModule } from '../workspaces/workspaces.module';
import { MEDIA_STORAGE_DRIVER } from './storage/media-storage.interface';
import { LocalMediaStorageDriver } from './storage/local-media-storage.driver';

@Module({
  imports: [WorkspacesModule],
  controllers: [MediaController],
  providers: [
    MediaService,
    MediaRepository,
    { provide: MEDIA_STORAGE_DRIVER, useClass: LocalMediaStorageDriver },
  ],
})
export class MediaModule {}
