import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { Labels } from '@bikerental/shared';
import type { RebuildComparison, RebuildTableComparison } from '@bikerental/shared';

@Component({
  selector: 'app-rebuild-comparison',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, DecimalPipe, MatCardModule, MatTableModule],
  templateUrl: './rebuild-comparison.component.html',
  styles: `
    :host {
      display: block;
      --mat-table-header-container-height: 36px;
      --mat-table-row-item-container-height: 36px;
    }
  `,
})
export class RebuildComparisonComponent {
  readonly comparison = input.required<RebuildComparison>();

  protected readonly Labels = Labels;
  protected readonly tableColumns = ['table', 'rows', 'figures'];
  protected readonly differenceColumns = [
    'table',
    'businessDate',
    'subjectKey',
    'metric',
    'before',
    'after',
    'delta',
  ];
  protected readonly truncated = computed(() => {
    const c = this.comparison();
    return c.differenceCount > c.differences.length
      ? Labels.RebuildDifferencesTruncated(c.differences.length, c.differenceCount)
      : null;
  });

  protected changed(t: RebuildTableComparison): boolean {
    return t.rowsBefore !== t.rowsAfter || t.figuresBefore !== t.figuresAfter;
  }
}
