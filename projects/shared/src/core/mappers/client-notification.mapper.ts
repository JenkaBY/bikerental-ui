import type { NotificationResponse } from '@api-models';
import type { ClientNotification } from '../models/client-notification.model';

export class ClientNotificationMapper {
  static fromResponse(r: NotificationResponse): ClientNotification {
    return {
      id: r.id,
      kind: r.kind,
      channel: r.channel,
      recipientUserId: r.recipientUserId,
      recipientAddress: r.recipientAddress || undefined,
      status: r.status,
      attempts: r.attempts,
      createdAt: new Date(r.createdAt),
      sentAt: r.sentAt ? new Date(r.sentAt) : undefined,
      lastFailureReason: r.lastFailureReason || undefined,
    };
  }
}
