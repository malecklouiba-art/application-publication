import sharp from 'sharp';

// `file-type` is ESM-only (see file-signature.validator.ts's comment) — Jest's
// default CJS test environment cannot resolve real ESM packages the way
// Node's native `import()` does (already verified working there), so this
// mock stands in for it here. It replicates the real library's actual magic-
// byte detection closely enough (JPEG/PNG signatures) that the tests below
// are still exercising FileSignatureValidator's own allowlist/rejection
// logic against real encoded bytes, not a canned answer.
jest.mock(
  'file-type',
  () => ({
    fileTypeFromBuffer: async (buffer: Buffer) => {
      if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
        return { ext: 'jpg', mime: 'image/jpeg' };
      }
      if (
        buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
      ) {
        return { ext: 'png', mime: 'image/png' };
      }
      if (buffer.length >= 4 && buffer.subarray(0, 4).toString('ascii') === '%PDF') {
        return { ext: 'pdf', mime: 'application/pdf' };
      }
      return undefined;
    },
  }),
  { virtual: true },
);

import { FileSignatureValidator } from './file-signature.validator';

describe('FileSignatureValidator', () => {
  const validator = new FileSignatureValidator();

  it('accepts a real JPEG by its magic bytes', async () => {
    const buffer = await sharp({
      create: { width: 10, height: 10, channels: 3, background: { r: 1, g: 2, b: 3 } },
    })
      .jpeg()
      .toBuffer();

    const result = await validator.detect(buffer);
    expect(result).toEqual({ mimeType: 'image/jpeg', type: 'IMAGE' });
  });

  it('accepts a real PNG by its magic bytes', async () => {
    const buffer = await sharp({
      create: { width: 10, height: 10, channels: 4, background: { r: 1, g: 2, b: 3, alpha: 0 } },
    })
      .png()
      .toBuffer();

    const result = await validator.detect(buffer);
    expect(result).toEqual({ mimeType: 'image/png', type: 'IMAGE' });
  });

  it('rejects a plain-text file even if it claims to be an image', async () => {
    const buffer = Buffer.from('#!/bin/sh\necho "not actually an image"\n', 'utf-8');
    await expect(validator.detect(buffer)).rejects.toThrow(/does not look like/);
  });

  it('rejects a file format outside the allowlist (e.g. a PDF)', async () => {
    const pdfMagicBytes = Buffer.from('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', 'binary');
    await expect(validator.detect(pdfMagicBytes)).rejects.toThrow(/does not look like/);
  });

  it('rejects an empty buffer', async () => {
    await expect(validator.detect(Buffer.alloc(0))).rejects.toThrow(/does not look like/);
  });
});
