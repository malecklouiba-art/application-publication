import sharp from 'sharp';
import { ImageProcessorService } from './image-processor.service';

async function makeJpeg(width: number, height: number): Promise<Buffer> {
  return sharp({
    create: { width, height, channels: 3, background: { r: 30, g: 120, b: 200 } },
  })
    .jpeg()
    .toBuffer();
}

describe('ImageProcessorService', () => {
  const service = new ImageProcessorService();

  it('downscales an oversized image to the max edge while keeping aspect ratio', async () => {
    const input = await makeJpeg(4000, 2000);
    const result = await service.process(input, 'image/jpeg');

    expect(result.width).toBe(2048);
    expect(result.height).toBe(1024);
    expect(result.mimeType).toBe('image/jpeg');
  });

  it('leaves a small image un-enlarged', async () => {
    const input = await makeJpeg(300, 200);
    const result = await service.process(input, 'image/jpeg');

    expect(result.width).toBe(300);
    expect(result.height).toBe(200);
  });

  it('shrinks file size relative to an uncompressed source', async () => {
    // A flat color compresses too well under any codec to prove anything;
    // random noise is the worst case for compression, so a reduction here
    // demonstrates the pipeline is actually re-encoding, not just relaying.
    const width = 800;
    const height = 800;
    const noise = Buffer.from(
      Array.from({ length: width * height * 3 }, () => Math.floor(Math.random() * 256)),
    );
    const input = await sharp(noise, { raw: { width, height, channels: 3 } }).png().toBuffer();

    const result = await service.process(input, 'image/jpeg');
    expect(result.buffer.length).toBeLessThan(input.length);
  });

  it('produces a thumbnail no larger than the thumbnail edge', async () => {
    const input = await makeJpeg(4000, 3000);
    const result = await service.process(input, 'image/jpeg');
    const meta = await sharp(result.thumbnailBuffer).metadata();

    expect(meta.width).toBeLessThanOrEqual(480);
    expect(meta.height).toBeLessThanOrEqual(480);
  });

  it('keeps PNGs as PNG (lossless assets, e.g. logos with transparency)', async () => {
    const input = await sharp({
      create: { width: 100, height: 100, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .png()
      .toBuffer();

    const result = await service.process(input, 'image/png');
    expect(result.mimeType).toBe('image/png');
  });
});
