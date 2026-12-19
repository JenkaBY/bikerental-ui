import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { PageEvent } from '@angular/material/paginator';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTableModule } from '@angular/material/table';
import { CatalogImportRow, CatalogRowOutcome } from '../../../core/models/catalog-file.model';
import { Labels } from '../../constant/labels';
import { PaginatorComponent } from '../paginator/paginator.component';

interface OutcomeStyle {
  readonly label: string;
  readonly icon: string;
  readonly classes: string;
}

const OUTCOMES: Record<CatalogRowOutcome, OutcomeStyle> = {
  CREATE: {
    label: Labels.ImpexActionNew,
    icon: 'add_circle',
    classes: 'bg-green-100 text-green-800',
  },
  UPDATE: { label: Labels.ImpexActionChanged, icon: 'edit', classes: 'bg-blue-100 text-blue-800' },
  UNCHANGED: {
    label: Labels.ImpexActionUnchanged,
    icon: 'drag_handle',
    classes: 'bg-slate-100 text-slate-600',
  },
  DEACTIVATE: {
    label: Labels.ImpexActionRemoved,
    icon: 'remove_circle',
    classes: 'bg-amber-100 text-amber-800',
  },
};

@Component({
  selector: 'app-catalog-import-changes-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatTableModule, MatIconModule, MatSlideToggleModule, PaginatorComponent],
  templateUrl: './catalog-import-changes-table.component.html',
})
export class CatalogImportChangesTableComponent {
  readonly rows = input.required<readonly CatalogImportRow[]>();
  readonly fieldLabels = input.required<Readonly<Record<string, string>>>();

  protected readonly Labels = Labels;
  protected readonly columns = ['row', 'action', 'key', 'changes'];
  protected readonly showUnchanged = signal(false);
  protected readonly pageIndex = signal(0);
  protected readonly pageSize = signal(20);

  protected readonly visible = computed(() =>
    this.showUnchanged() ? this.rows() : this.rows().filter((r) => r.outcome !== 'UNCHANGED'),
  );
  protected readonly page = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.visible().slice(start, start + this.pageSize());
  });

  protected outcome(row: CatalogImportRow): OutcomeStyle {
    return OUTCOMES[row.outcome];
  }

  protected label(column: string): string {
    return this.fieldLabels()[column] ?? this.fieldLabels()[column.toLowerCase()] ?? column;
  }

  protected toggleUnchanged(checked: boolean): void {
    this.showUnchanged.set(checked);
    this.pageIndex.set(0);
  }

  protected onPage(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }
}
