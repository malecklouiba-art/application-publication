import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { MediaStorageDriver, StoredFile } from './media-storage.interface';

const UPLOAD_SUBDIR = 'uploads';

// Dev/small-scale default: files live on local disk, served statically by
// Nest (see main.ts's useStaticAssets). Swappable for an S3 driver in
// Phase 6 without touching MediaService — both implement the same
// MediaStorageDriver interface.
@Injectable()
export class LocalMediaStorageDriver implements MediaStorageDriver {
  private readonly uploadDir: string;
  private readonly publicBaseUrl: string;

  constructor(config: ConfigService) {
    this.uploadDir = join(process.cwd(), UPLOAD_SUBDIR);
    const apiPort = config.get<number>('apiPort', 3001);
    this.publicBaseUrl = config.get<string>('publicApiUrl') ?? `http://localhost:${apiPort}`;
  }

  async save(buffer: Buffer, originalFilename: string, _mimeType: string): Promise<StoredFile> {
    await mkdir(this.uploadDir, { recursive: true });

    const safeExtension = extractSafeExtension(originalFilename);
    const storageKey = `${randomUUID()}${safeExtension}`;
    await writeFile(join(this.uploadDir, storageKey), buffer);

    return {
      storageKey,
      url: `${this.publicBaseUrl}/${UPLOAD_SUBDIR}/${storageKey}`,
    };
  }

  async delete(storageKey: string): Promise<void> {
    await unlink(join(this.uploadDir, storageKey)).catch(() => undefined);
  }
}

function extractSafeExtension(filename: string): string {
  const match = /\.[a-zA-Z0-9]{1,8}$/.exec(filename);
  return match ? match[0].toLowerCase() : '';
}
