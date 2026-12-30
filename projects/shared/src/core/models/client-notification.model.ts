export type ClientNotificationKind =
  | 'BUSINESS_REGISTERED'
  | 'PASSWORD_SETUP_LINK'
  | 'CLIENT_EXPORT_READY'
  | 'CLIENT_EXPORT_PASSWORD'
  | 'CLIENT_EXPORT_FAILED'
  | 'TEMPORARY_PASSWORD';

export type ClientNotificationChannel = 'EMAIL';

export type ClientNotificationStatus = 'PENDING' | 'SENT' | 'FAILED';

export interface ClientNotification {
  readonly id: string;
  readonly kind: ClientNotificationKind;
  readonly channel: ClientNotificationChannel;
  readonly recipientUserId: string;
  readonly recipientAddress?: string;
  readonly status: ClientNotificationStatus;
  readonly attempts: number;
  readonly createdAt: Date;
  readonly sentAt?: Date;
  readonly lastFailureReason?: string;
}
