import { Injectable } from '@nestjs/common';
import sharp from 'sharp';

const MAX_EDGE_PX = 2048;
const THUMBNAIL_EDGE_PX = 480;
const JPEG_QUALITY = 82;
const WEBP_QUALITY = 82;

export interface ProcessedImage {
  buffer: Buffer;
  thumbnailBuffer: Buffer;
  mimeType: string;
  width: number;
  height: number;
}

// Downscales oversized uploads and re-encodes at a quality that keeps images
// visually lossless while cutting file size, plus a small thumbnail for grid
// views — both derived from the same sharp pipeline so metadata (EXIF
// orientation) is only read once. PNGs stay PNG (lossless assets, e.g. logos
// with transparency); everything else normalizes to JPEG.
@Injectable()
export class ImageProcessorService {
  async process(buffer: Buffer, mimeType: string): Promise<ProcessedImage> {
    const isPng = mimeType === 'image/png';
    const pipeline = sharp(buffer).rotate();

    const main = await pipeline
      .clone()
      .resize({ width: MAX_EDGE_PX, height: MAX_EDGE_PX, fit: 'inside', withoutEnlargement: true })
      .toFormat(isPng ? 'png' : 'jpeg', isPng ? { compressionLevel: 8 } : { quality: JPEG_QUALITY })
      .toBuffer({ resolveWithObject: true });

    const thumbnailBuffer = await pipeline
      .clone()
      .resize({
        width: THUMBNAIL_EDGE_PX,
        height: THUMBNAIL_EDGE_PX,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .toFormat('webp', { quality: WEBP_QUALITY })
      .toBuffer();

    return {
      buffer: main.data,
      thumbnailBuffer,
      mimeType: isPng ? 'image/png' : 'image/jpeg',
      width: main.info.width,
      height: main.info.height,
    };
  }
}
