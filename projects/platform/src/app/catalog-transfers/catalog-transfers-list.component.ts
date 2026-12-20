import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import type { PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import {
  CatalogTransfersStore,
  ErrorMessageResolver,
  Labels,
  PaginatorComponent,
} from '@bikerental/shared';
import type { CatalogTransfer, CatalogTransferCount } from '@bikerental/shared';
import {
  catalogLabel,
  TRANSFER_ACTION_LABELS,
  TRANSFER_COUNT_LABELS,
  TRANSFER_OUTCOME_CLASSES,
  TRANSFER_OUTCOME_LABELS,
} from './catalog-transfer-labels';
import { CatalogTransfersFilterComponent } from './catalog-transfers-filter.component';
import {
  CatalogTransfersPurgeDialogComponent,
  type CatalogTransfersPurgeDialogData,
} from './catalog-transfers-purge-dialog.component';

const KB = 1024;

@Component({
  selector: 'app-catalog-transfers-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CatalogTransfersStore],
  imports: [
    CatalogTransfersFilterComponent,
    DatePipe,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatTableModule,
    PaginatorComponent,
  ],
  templateUrl: './catalog-transfers-list.component.html',
})
export class CatalogTransfersListComponent {
  protected readonly Labels = Labels;
  protected readonly store = inject(CatalogTransfersStore);
  protected readonly catalogLabel = catalogLabel;
  protected readonly displayedColumns = [
    'occurredAt',
    'business',
    'catalog',
    'action',
    'outcome',
    'counts',
    'reason',
    'size',
    'duration',
    'user',
  ];

  private readonly dialog = inject(MatDialog);
  private readonly messages = inject(ErrorMessageResolver);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.store.load();
  }

  protected actionLabel(t: CatalogTransfer): string {
    return TRANSFER_ACTION_LABELS[t.action];
  }

  protected outcomeLabel(t: CatalogTransfer): string {
    return TRANSFER_OUTCOME_LABELS[t.outcome];
  }

  protected outcomeClass(t: CatalogTransfer): string {
    return TRANSFER_OUTCOME_CLASSES[t.outcome];
  }

  protected countLabel(c: CatalogTransferCount): string {
    return TRANSFER_COUNT_LABELS[c.type];
  }

  protected reason(t: CatalogTransfer): string {
    return t.reasonCode ? this.messages.resolveCode(t.reasonCode) : '—';
  }

  protected size(t: CatalogTransfer): string {
    if (t.fileSize === null) return '—';
    if (t.fileSize < KB) return Labels.fileSizeBytes(String(t.fileSize));
    if (t.fileSize < KB * KB) return Labels.fileSizeKilobytes((t.fileSize / KB).toFixed(1));
    return Labels.fileSizeMegabytes((t.fileSize / KB / KB).toFixed(1));
  }

  protected duration(t: CatalogTransfer): string {
    return Labels.durationSeconds((t.durationMillis / 1000).toFixed(2));
  }

  protected onPageChange(event: PageEvent): void {
    this.store.setPage(event.pageIndex, event.pageSize);
  }

  protected openPurge(): void {
    const data: CatalogTransfersPurgeDialogData = { store: this.store };
    this.dialog
      .open(CatalogTransfersPurgeDialogComponent, { data, width: '480px' })
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (result) this.store.load();
      });
  }
}
