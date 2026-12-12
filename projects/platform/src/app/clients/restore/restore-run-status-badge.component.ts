import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Labels } from '@bikerental/shared';
import type { RestoreRunStatus } from '@bikerental/shared';

const STATUS_LABELS: Record<RestoreRunStatus, string> = {
  IN_PROGRESS: Labels.RestoreStatusInProgress,
  COMPLETED: Labels.RestoreStatusCompleted,
  ROLLED_BACK: Labels.RestoreStatusRolledBack,
  ABANDONED: Labels.RestoreStatusAbandoned,
};

const STATUS_CLASSES: Record<RestoreRunStatus, string> = {
  IN_PROGRESS: 'bg-sky-100 text-sky-800',
  COMPLETED: 'bg-green-100 text-green-800',
  ROLLED_BACK: 'bg-amber-100 text-amber-800',
  ABANDONED: 'bg-slate-200 text-slate-600',
};

@Component({
  selector: 'app-restore-run-status-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span
    class="inline-flex items-center px-2 py-1 rounded text-xs font-medium whitespace-nowrap"
    [class]="classes()"
    >{{ label() }}</span
  >`,
})
export class RestoreRunStatusBadgeComponent {
  readonly status = input.required<RestoreRunStatus>();

  protected readonly label = computed(() => STATUS_LABELS[this.status()]);
  protected readonly classes = computed(() => STATUS_CLASSES[this.status()]);
}
