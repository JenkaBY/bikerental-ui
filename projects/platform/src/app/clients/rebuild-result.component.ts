import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Labels } from '@bikerental/shared';

@Component({
  selector: 'app-rebuild-result',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  template: `
    @if (differencesFound() === true) {
      <span
        class="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold bg-red-600 text-white whitespace-nowrap"
      >
        <mat-icon class="!size-4 !text-base !leading-4">warning</mat-icon>
        {{ countLabel() }}
      </span>
    } @else if (differencesFound() === false) {
      <span class="inline-flex items-center gap-1 text-xs text-green-700 whitespace-nowrap">
        <mat-icon class="!size-4 !text-base !leading-4">check_circle</mat-icon>
        {{ Labels.RebuildNoDifferences }}
      </span>
    } @else {
      <span class="text-slate-400">—</span>
    }
  `,
})
export class RebuildResultComponent {
  readonly differencesFound = input<boolean | null>(null);
  readonly differenceCount = input<number>(0);

  protected readonly Labels = Labels;
  protected readonly countLabel = computed(() =>
    Labels.RebuildDifferencesCount(this.differenceCount()),
  );
}
