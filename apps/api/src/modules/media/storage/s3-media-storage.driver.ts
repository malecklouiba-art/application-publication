import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import type { MediaStorageDriver, StoredFile } from './media-storage.interface';

// Selected instead of LocalMediaStorageDriver whenever S3_BUCKET/S3_ACCESS_KEY_ID
// are set (see media.module.ts's factory provider) — same MediaStorageDriver
// contract, so MediaService and ImageProcessorService are unaffected by which
// one is active. Works against any S3-compatible endpoint (AWS S3, Cloudflare
// R2, MinIO, ...) by pointing S3_ENDPOINT at it; omit it to target AWS S3
// directly.
@Injectable()
export class S3MediaStorageDriver implements MediaStorageDriver {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly publicBaseUrl: string;

  constructor(config: ConfigService) {
    const endpoint = config.get<string>('s3.endpoint');
    const region = config.get<string>('s3.region', 'auto');
    this.bucket = config.get<string>('s3.bucket', 'social-scheduler-media');

    // Constructing this client never throws even when S3 isn't configured —
    // media.module.ts's factory only routes calls here once s3.bucket and
    // s3.accessKeyId are actually set, so an unused instance staying inert is
    // the correct behavior (matches how S3MediaStorageDriver-as-unused-DI-
    // provider is wired up).
    this.client = new S3Client({
      region,
      endpoint,
      // Path-style is required by most self-hosted S3-compatible servers
      // (MinIO, R2 in some setups); AWS S3 works with either.
      forcePathStyle: Boolean(endpoint),
      credentials: {
        accessKeyId: config.get<string>('s3.accessKeyId', ''),
        secretAccessKey: config.get<string>('s3.secretAccessKey', ''),
      },
    });

    this.publicBaseUrl = endpoint
      ? `${endpoint.replace(/\/$/, '')}/${this.bucket}`
      : `https://${this.bucket}.s3.${region}.amazonaws.com`;
  }

  async save(buffer: Buffer, originalFilename: string, mimeType: string): Promise<StoredFile> {
    const storageKey = `${randomUUID()}${extractSafeExtension(originalFilename)}`;

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: storageKey,
        Body: buffer,
        ContentType: mimeType,
      }),
    );

    return { storageKey, url: `${this.publicBaseUrl}/${storageKey}` };
  }

  async delete(storageKey: string): Promise<void> {
    await this.client
      .send(new DeleteObjectCommand({ Bucket: this.bucket, Key: storageKey }))
      .catch(() => undefined);
  }
}

function extractSafeExtension(filename: string): string {
  const match = /\.[a-zA-Z0-9]{1,8}$/.exec(filename);
  return match ? match[0].toLowerCase() : '';
}
