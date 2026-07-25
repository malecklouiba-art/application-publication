import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MediaController } from './media.controller';
import { MediaService } from './media.service';
import { MediaRepository } from './media.repository';
import { WorkspacesModule } from '../workspaces/workspaces.module';
import { TagsModule } from '../tags/tags.module';
import { ImageProcessorService } from './processing/image-processor.service';
import { FileSignatureValidator } from './validation/file-signature.validator';
import { MEDIA_STORAGE_DRIVER } from './storage/media-storage.interface';
import { LocalMediaStorageDriver } from './storage/local-media-storage.driver';
import { S3MediaStorageDriver } from './storage/s3-media-storage.driver';

@Module({
  imports: [ConfigModule, WorkspacesModule, TagsModule],
  controllers: [MediaController],
  providers: [
    MediaService,
    MediaRepository,
    ImageProcessorService,
    FileSignatureValidator,
    LocalMediaStorageDriver,
    S3MediaStorageDriver,
    {
      provide: MEDIA_STORAGE_DRIVER,
      inject: [ConfigService, LocalMediaStorageDriver, S3MediaStorageDriver],
      // S3 kicks in only once it's actually configured (bucket + access key
      // set) — local disk remains the zero-config default, matching the
      // Phase 4 behavior for anyone who hasn't set S3_* env vars.
      useFactory: (
        config: ConfigService,
        local: LocalMediaStorageDriver,
        s3: S3MediaStorageDriver,
      ) => (config.get<string>('s3.accessKeyId') ? s3 : local),
    },
  ],
  exports: [MediaRepository],
})
export class MediaModule {}
