import { BadRequestException, Injectable } from '@nestjs/common';
import type { MediaType } from '@app/database';

const ALLOWED_SIGNATURES: Record<string, MediaType> = {
  'image/jpeg': 'IMAGE',
  'image/png': 'IMAGE',
  'image/webp': 'IMAGE',
  'image/gif': 'IMAGE',
  'video/mp4': 'VIDEO',
  'video/quicktime': 'VIDEO',
  'video/webm': 'VIDEO',
};

export interface DetectedFile {
  mimeType: string;
  type: MediaType;
}

// Multer only reports whatever Content-Type the client's request declared —
// trivially spoofable (rename a .exe to photo.jpg, or hand-craft the
// multipart headers) and, before this, the only check standing between an
// arbitrary upload and being written to disk/S3 and served back out under
// this app's domain. This sniffs the file's actual magic bytes instead and
// only accepts a small explicit allowlist of real image/video formats.
@Injectable()
export class FileSignatureValidator {
  async detect(buffer: Buffer): Promise<DetectedFile> {
    // file-type is ESM-only — see gemini.client.ts for the same dynamic-
    // import workaround for this sandbox's CJS/ESM interop constraint.
    const { fileTypeFromBuffer } = await import('file-type');
    const detected = await fileTypeFromBuffer(buffer);

    if (!detected || !(detected.mime in ALLOWED_SIGNATURES)) {
      throw new BadRequestException(
        'This file does not look like a supported image or video (checked by content, not by name or declared type).',
      );
    }

    return { mimeType: detected.mime, type: ALLOWED_SIGNATURES[detected.mime]! };
  }
}
