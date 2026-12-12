import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Labels } from '../../constant/labels';
import {
  isClientExportPending,
  type ClientExportStatus,
} from '../../../core/models/client-export.model';

const STATUS_LABELS: Record<ClientExportStatus, string> = {
  QUEUED: Labels.ClientExportStatusQueued,
  RUNNING: Labels.ClientExportStatusRunning,
  READY: Labels.ClientExportStatusReady,
  FAILED: Labels.ClientExportStatusFailed,
  EXPIRED: Labels.ClientExportStatusExpired,
};

const STATUS_CLASSES: Record<ClientExportStatus, string> = {
  QUEUED: 'bg-amber-100 text-amber-800',
  RUNNING: 'bg-sky-100 text-sky-800',
  READY: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  EXPIRED: 'bg-slate-200 text-slate-600',
};

@Component({
  selector: 'app-client-export-status-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span
    class="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium whitespace-nowrap"
    [class]="classes()"
  >
    @if (pending()) {
      <span class="size-2 rounded-full bg-current animate-pulse"></span>
    }
    {{ label() }}
  </span>`,
})
export class ClientExportStatusBadgeComponent {
  readonly status = input.required<ClientExportStatus>();

  protected readonly label = computed(() => STATUS_LABELS[this.status()]);
  protected readonly classes = computed(() => STATUS_CLASSES[this.status()]);
  protected readonly pending = computed(() => isClientExportPending(this.status()));
}
