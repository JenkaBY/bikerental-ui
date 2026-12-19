import { Clipboard } from '@angular/cdk/clipboard';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PageEvent } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ErrorMessageResolver } from '../../../core/errors/error-message.resolver';
import { NotificationService } from '../../../core/errors/notification.service';
import { CatalogCellError } from '../../../core/models/catalog-file.model';
import { Labels } from '../../constant/labels';
import { PaginatorComponent } from '../paginator/paginator.component';

interface ErrorLine {
  readonly cell: string;
  readonly column: string;
  readonly problem: string;
}

@Component({
  selector: 'app-catalog-import-errors-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatTableModule, MatButtonModule, MatIconModule, MatTooltipModule, PaginatorComponent],
  template: `
    <p class="m-0 mb-2 text-sm text-slate-600">{{ Labels.ImpexErrorsHelp }}</p>
    <table mat-table [dataSource]="page()" class="w-full">
      <ng-container matColumnDef="cell">
        <th mat-header-cell *matHeaderCellDef>{{ Labels.ImpexColCell }}</th>
        <td mat-cell *matCellDef="let line">
          <span class="font-mono">{{ line.cell }}</span>
          @if (line.cell) {
            <button
              mat-icon-button
              type="button"
              class="icon-btn-sm"
              [matTooltip]="Labels.ImpexCopyCell"
              [attr.aria-label]="Labels.ImpexCopyCell"
              (click)="copy(line.cell)"
            >
              <mat-icon>content_copy</mat-icon>
            </button>
          }
        </td>
      </ng-container>
      <ng-container matColumnDef="column">
        <th mat-header-cell *matHeaderCellDef>{{ Labels.ImpexColColumn }}</th>
        <td mat-cell *matCellDef="let line">{{ line.column }}</td>
      </ng-container>
      <ng-container matColumnDef="problem">
        <th mat-header-cell *matHeaderCellDef>{{ Labels.ImpexColProblem }}</th>
        <td mat-cell *matCellDef="let line">{{ line.problem }}</td>
      </ng-container>
      <tr mat-header-row *matHeaderRowDef="columns"></tr>
      <tr mat-row *matRowDef="let _row; columns: columns"></tr>
    </table>
    <app-paginator
      [length]="lines().length"
      [pageIndex]="pageIndex()"
      [pageSize]="pageSize()"
      (page)="onPage($event)"
    />
  `,
})
export class CatalogImportErrorsTableComponent {
  readonly errors = input.required<readonly CatalogCellError[]>();
  readonly fieldLabels = input.required<Readonly<Record<string, string>>>();

  protected readonly Labels = Labels;
  protected readonly columns = ['cell', 'column', 'problem'];
  protected readonly pageIndex = signal(0);
  protected readonly pageSize = signal(20);

  private readonly resolver = inject(ErrorMessageResolver);
  private readonly clipboard = inject(Clipboard);
  private readonly notifications = inject(NotificationService);

  protected readonly lines = computed<ErrorLine[]>(() =>
    [...this.errors()].sort(compareErrors).map((e) => ({
      cell: e.row === null ? '' : `${e.sheet}!${e.columnLetter}${e.row}`,
      column:
        this.fieldLabels()[e.column] ?? this.fieldLabels()[e.column.toLowerCase()] ?? e.column,
      problem: this.resolver.resolveCatalogCell(e.code, { ...e.params }),
    })),
  );
  protected readonly page = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.lines().slice(start, start + this.pageSize());
  });

  protected onPage(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  protected copy(cell: string): void {
    if (this.clipboard.copy(cell)) this.notifications.success(Labels.ImpexCellCopied);
  }
}

function compareErrors(a: CatalogCellError, b: CatalogCellError): number {
  return (
    a.sheet.localeCompare(b.sheet) ||
    (a.row ?? 0) - (b.row ?? 0) ||
    a.columnLetter.localeCompare(b.columnLetter)
  );
}
