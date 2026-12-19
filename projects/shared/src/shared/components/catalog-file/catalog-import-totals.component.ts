import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CatalogImportMode, CatalogImportReport } from '../../../core/models/catalog-file.model';
import { Labels } from '../../constant/labels';

interface TotalChip {
  readonly label: string;
  readonly value: number;
  readonly classes: string;
}

@Component({
  selector: 'app-catalog-import-totals',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="m-0 flex list-none flex-wrap gap-2 p-0 text-sm tabular-nums">
      @for (chip of chips(); track chip.label) {
        <li class="rounded-full px-3 py-1 font-medium" [class]="chip.classes">
          {{ chip.label }} {{ chip.value }}
        </li>
      }
    </ul>
  `,
})
export class CatalogImportTotalsComponent {
  readonly report = input.required<CatalogImportReport>();
  readonly mode = input.required<CatalogImportMode>();

  protected readonly chips = computed<TotalChip[]>(() => {
    const t = this.report().totals;
    const all: TotalChip[] = [
      { label: Labels.ImpexTotalRows, value: t.rows, classes: 'bg-slate-100 text-slate-700' },
      { label: Labels.ImpexTotalNew, value: t.created, classes: 'bg-green-100 text-green-800' },
      { label: Labels.ImpexTotalChanged, value: t.updated, classes: 'bg-blue-100 text-blue-800' },
      {
        label: Labels.ImpexTotalUnchanged,
        value: t.unchanged,
        classes: 'bg-slate-100 text-slate-600',
      },
      { label: Labels.ImpexTotalRemoved, value: t.removed, classes: 'bg-amber-100 text-amber-800' },
      { label: Labels.ImpexTotalErrors, value: t.errorCount, classes: 'bg-red-100 text-red-800' },
    ];
    return all.filter((chip, index) => index === 0 || chip.value > 0);
  });
}
