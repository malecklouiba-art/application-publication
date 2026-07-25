import { ConfigService } from '@nestjs/config';
import { DeleteObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { S3MediaStorageDriver } from './s3-media-storage.driver';

const send = jest.fn().mockResolvedValue({});

jest.mock('@aws-sdk/client-s3', () => {
  const actual = jest.requireActual('@aws-sdk/client-s3');
  return {
    ...actual,
    S3Client: jest.fn().mockImplementation(() => ({ send })),
  };
});

function makeConfig(overrides: Record<string, string> = {}): ConfigService {
  const values: Record<string, string> = {
    's3.bucket': 'test-bucket',
    's3.region': 'auto',
    's3.accessKeyId': 'test-access-key',
    's3.secretAccessKey': 'test-secret-key',
    ...overrides,
  };
  return { get: (key: string, fallback?: string) => values[key] ?? fallback } as ConfigService;
}

// This exercises the driver's own logic (key generation, URL building,
// command shapes) against a mocked S3Client — this sandbox's proxy blocks
// reaching a real S3-compatible endpoint (see docs/ARCHITECTURE.md), the
// same limitation as Docker Hub and the Meta/Snapchat OAuth apps.
describe('S3MediaStorageDriver', () => {
  beforeEach(() => send.mockClear());

  it('uploads via PutObjectCommand and returns a public URL under an AWS-style host', async () => {
    const driver = new S3MediaStorageDriver(makeConfig());
    const result = await driver.save(Buffer.from('hello'), 'photo.JPG', 'image/jpeg');

    expect(send).toHaveBeenCalledTimes(1);
    const command = send.mock.calls[0][0];
    expect(command).toBeInstanceOf(PutObjectCommand);
    expect(command.input).toMatchObject({ Bucket: 'test-bucket', ContentType: 'image/jpeg' });
    expect(command.input.Key).toMatch(/^[0-9a-f-]{36}\.jpg$/);
    expect(result.url).toBe(`https://test-bucket.s3.auto.amazonaws.com/${result.storageKey}`);
  });

  it('builds a path-style URL when a custom endpoint is configured', async () => {
    const driver = new S3MediaStorageDriver(
      makeConfig({ 's3.endpoint': 'https://minio.example.internal' }),
    );
    const result = await driver.save(Buffer.from('hello'), 'clip.mp4', 'video/mp4');

    expect(result.url).toBe(
      `https://minio.example.internal/test-bucket/${result.storageKey}`,
    );
  });

  it('deletes via DeleteObjectCommand', async () => {
    const driver = new S3MediaStorageDriver(makeConfig());
    await driver.delete('some-key.jpg');

    expect(send).toHaveBeenCalledTimes(1);
    const command = send.mock.calls[0][0];
    expect(command).toBeInstanceOf(DeleteObjectCommand);
    expect(command.input).toMatchObject({ Bucket: 'test-bucket', Key: 'some-key.jpg' });
  });

  it('swallows delete errors instead of throwing', async () => {
    send.mockRejectedValueOnce(new Error('not found'));
    const driver = new S3MediaStorageDriver(makeConfig());

    await expect(driver.delete('missing-key.jpg')).resolves.toBeUndefined();
  });
});
