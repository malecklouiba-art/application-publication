'use client';

import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EmptyState } from './empty-state';
import {
  useMarkAllNotificationsRead,
  useNotifications,
} from '@/features/notifications/use-notifications';

export function NotificationsPanel() {
  const { data: notifications } = useNotifications();
  const markAllRead = useMarkAllNotificationsRead();

  if (!notifications || notifications.length === 0) {
    return (
      <EmptyState
        icon={Bell}
        title="Aucune notification"
        description="Erreurs de publication, jetons expirés et confirmations apparaîtront ici."
      />
    );
  }

  const unreadCount = notifications.filter((notification) => !notification.isRead).length;

  return (
    <div className="space-y-3">
      {unreadCount > 0 && (
        <div className="flex justify-end">
          <Button variant="ghost" size="sm" onClick={() => markAllRead.mutate()}>
            Tout marquer comme lu
          </Button>
        </div>
      )}
      <ul className="space-y-2">
        {notifications.slice(0, 6).map((notification) => (
          <li
            key={notification.id}
            className="border-border flex items-start gap-2 rounded-lg border px-3 py-2.5"
          >
            {!notification.isRead && (
              <span className="bg-primary mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" />
            )}
            <div className={notification.isRead ? 'pl-3.5' : ''}>
              <p className="text-sm font-medium">{notification.title}</p>
              <p className="text-muted-foreground text-sm">{notification.message}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
