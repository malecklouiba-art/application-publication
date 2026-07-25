import { Injectable } from '@nestjs/common';
import { NotificationsRepository } from './notifications.repository';

@Injectable()
export class NotificationsService {
  constructor(private readonly notificationsRepository: NotificationsRepository) {}

  list(userId: string) {
    return this.notificationsRepository.listForUser(userId);
  }

  markRead(id: string, userId: string) {
    return this.notificationsRepository.markRead(id, userId);
  }

  markAllRead(userId: string) {
    return this.notificationsRepository.markAllRead(userId);
  }
}
