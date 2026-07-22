export const NOTIFICATION_TYPES = [
  'POST_PUBLISHED',
  'POST_FAILED',
  'ACCOUNT_EXPIRED',
  'TOKEN_EXPIRED',
  'SYSTEM',
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export interface NotificationDto {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}
