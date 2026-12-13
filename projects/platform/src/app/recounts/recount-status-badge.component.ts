import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { UsageRecountStatus } from '@bikerental/shared';
import { RECOUNT_STATUS_CLASSES, RECOUNT_STATUS_LABELS } from './recount-labels';

@Component({
  selector: 'app-recount-status-badge',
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
export class RecountStatusBadgeComponent {
  readonly status = input.required<UsageRecountStatus>();

  protected readonly label = computed(() => RECOUNT_STATUS_LABELS[this.status()]);
  protected readonly classes = computed(() => RECOUNT_STATUS_CLASSES[this.status()]);
}
