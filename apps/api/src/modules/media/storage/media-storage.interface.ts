export interface StoredFile {
  url: string;
  // Storage-internal identifier used to delete the file later (a path for
  // local disk, an object key for S3 — opaque to callers).
  storageKey: string;
}

export const MEDIA_STORAGE_DRIVER = Symbol('MEDIA_STORAGE_DRIVER');

export interface MediaStorageDriver {
  save(buffer: Buffer, originalFilename: string, mimeType: string): Promise<StoredFile>;
  delete(storageKey: string): Promise<void>;
}
