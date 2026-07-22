import { apiUpload } from '@/lib/api-client';
import type { MediaAssetDto } from '@app/types';

export function uploadMedia(workspaceId: string, file: File): Promise<MediaAssetDto> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('workspaceId', workspaceId);
  return apiUpload<MediaAssetDto>('/api/media', formData);
}
