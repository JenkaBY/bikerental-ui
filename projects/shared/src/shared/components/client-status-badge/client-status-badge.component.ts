import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Labels } from '../../constant/labels';
import type { ClientStatus } from '../../../core/models/client.model';

export const CLIENT_STATUS_LABELS: Record<ClientStatus, string> = {
  DRAFT: Labels.ClientStatusDraft,
  WAITING_FOR_CONFIRMATION: Labels.ClientStatusWaitingForConfirmation,
  CONFIRMATION_EXPIRED: Labels.ClientStatusConfirmationExpired,
  ACTIVE: Labels.ClientStatusActive,
  SUSPENDED: Labels.ClientStatusSuspended,
  CLOSED: Labels.ClientStatusClosed,
  INACTIVE: Labels.ClientStatusInactive,
};

const STATUS_CLASSES: Record<ClientStatus, string> = {
  DRAFT: 'bg-slate-100 text-slate-700',
  WAITING_FOR_CONFIRMATION: 'bg-sky-100 text-sky-800',
  CONFIRMATION_EXPIRED: 'bg-orange-100 text-orange-800',
  ACTIVE: 'bg-green-100 text-green-800',
  SUSPENDED: 'bg-amber-100 text-amber-800',
  CLOSED: 'bg-red-100 text-red-800',
  INACTIVE: 'bg-slate-200 text-slate-600',
};

@Component({
  selector: 'app-client-status-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="px-2 py-1 rounded text-xs font-medium" [class]="classes()">{{
    label()
  }}</span>`,
})
export class ClientStatusBadgeComponent {
  readonly status = input.required<ClientStatus>();

  protected readonly label = computed(() => CLIENT_STATUS_LABELS[this.status()]);
  protected readonly classes = computed(() => STATUS_CLASSES[this.status()]);
}
