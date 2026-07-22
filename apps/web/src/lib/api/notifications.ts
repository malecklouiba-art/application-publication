import { apiFetch } from '@/lib/api-client';
import type { NotificationDto } from '@app/types';

export function listNotifications(): Promise<NotificationDto[]> {
  return apiFetch<NotificationDto[]>('/api/notifications');
}

export function markNotificationRead(id: string): Promise<void> {
  return apiFetch<void>(`/api/notifications/${id}/read`, { method: 'PATCH' });
}

export function markAllNotificationsRead(): Promise<void> {
  return apiFetch<void>('/api/notifications/read-all', { method: 'PATCH' });
}
