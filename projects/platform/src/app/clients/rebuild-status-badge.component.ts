import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Labels } from '@bikerental/shared';
import type { AnalyticsRebuildStatus } from '@bikerental/shared';

const STATUS_LABELS: Record<AnalyticsRebuildStatus, string> = {
  RUNNING: Labels.RebuildStatusRunning,
  SUCCEEDED: Labels.RebuildStatusSucceeded,
  FAILED: Labels.RebuildStatusFailed,
  ABANDONED: Labels.RebuildStatusAbandoned,
};

const STATUS_CLASSES: Record<AnalyticsRebuildStatus, string> = {
  RUNNING: 'bg-sky-100 text-sky-800',
  SUCCEEDED: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  ABANDONED: 'bg-slate-200 text-slate-600',
};

@Component({
  selector: 'app-rebuild-status-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span
    class="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium whitespace-nowrap"
    [class]="classes()"
  >
    @if (status() === 'RUNNING') {
      <span class="size-2 rounded-full bg-sky-500 animate-pulse"></span>
    }
    {{ label() }}
  </span>`,
})
export class RebuildStatusBadgeComponent {
  readonly status = input.required<AnalyticsRebuildStatus>();

  protected readonly label = computed(() => STATUS_LABELS[this.status()]);
  protected readonly classes = computed(() => STATUS_CLASSES[this.status()]);
}
