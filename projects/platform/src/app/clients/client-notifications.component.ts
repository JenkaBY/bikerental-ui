import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import type { PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import {
  ClientNotificationsStore,
  Labels,
  LocalTimestampPipe,
  PaginatorComponent,
} from '@bikerental/shared';
import type { ClientNotificationKind, ClientNotificationStatus } from '@bikerental/shared';

const KIND_LABELS: Record<ClientNotificationKind, string> = {
  BUSINESS_REGISTERED: Labels.ClientNotificationKindBusinessRegistered,
  PASSWORD_SETUP_LINK: Labels.ClientNotificationKindPasswordSetupLink,
  CLIENT_EXPORT_READY: Labels.ClientNotificationKindExportReady,
  CLIENT_EXPORT_PASSWORD: Labels.ClientNotificationKindExportPassword,
  CLIENT_EXPORT_FAILED: Labels.ClientNotificationKindExportFailed,
  TEMPORARY_PASSWORD: Labels.ClientNotificationKindTemporaryPassword,
};

const STATUS_LABELS: Record<ClientNotificationStatus, string> = {
  PENDING: Labels.ClientNotificationStatusPending,
  SENT: Labels.ClientNotificationStatusSent,
  FAILED: Labels.ClientNotificationStatusFailed,
};

const STATUS_CLASSES: Record<ClientNotificationStatus, string> = {
  PENDING: 'bg-slate-100 text-slate-700',
  SENT: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
};

const FAILURE_LABELS: Record<string, string> = {
  'mail.unreachable': Labels.ClientNotificationFailureUnreachable,
  'mail.timeout': Labels.ClientNotificationFailureTimeout,
  'mail.authentication_failed': Labels.ClientNotificationFailureAuthentication,
  'mail.send_failed': Labels.ClientNotificationFailureSendFailed,
  'notification.recipient.unknown': Labels.ClientNotificationFailureRecipientUnknown,
};

@Component({
  selector: 'app-client-notifications',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ClientNotificationsStore],
  imports: [
    LocalTimestampPipe,
    MatButtonModule,
    MatCardModule,
    PaginatorComponent,
    MatProgressBarModule,
    MatTableModule,
  ],
  templateUrl: './client-notifications.component.html',
})
export class ClientNotificationsComponent {
  readonly slug = input.required<string>();
  readonly version = input<number>(0);

  protected readonly Labels = Labels;
  protected readonly store = inject(ClientNotificationsStore);
  protected readonly displayedColumns = [
    'createdAt',
    'kind',
    'recipient',
    'status',
    'attempts',
    'sentAt',
    'failure',
  ];

  constructor() {
    effect(() => {
      const slug = this.slug();
      this.version();
      untracked(() => this.store.load(slug));
    });
  }

  protected kindLabel(kind: ClientNotificationKind): string {
    return KIND_LABELS[kind] ?? kind;
  }

  protected statusLabel(status: ClientNotificationStatus): string {
    return STATUS_LABELS[status] ?? status;
  }

  protected statusClass(status: ClientNotificationStatus): string {
    return STATUS_CLASSES[status] ?? STATUS_CLASSES.PENDING;
  }

  protected failureLabel(code: string | undefined): string {
    if (!code) return '—';
    return FAILURE_LABELS[code] ?? Labels.ClientNotificationFailureUnknown;
  }

  protected onPageChange(event: PageEvent): void {
    this.store.setPage(event.pageIndex, event.pageSize);
  }
}
