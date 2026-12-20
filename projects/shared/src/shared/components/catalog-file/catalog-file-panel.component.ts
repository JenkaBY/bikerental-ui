import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CatalogFileStore } from '../../../core/state/catalog-file.store';
import { CATALOG_FILE_MAX_BYTES, CatalogFileConfig } from '../../../core/models/catalog-file.model';
import { Labels } from '../../constant/labels';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../confirm-dialog/confirm-dialog.component';
import { SegmentedTabsComponent, SegmentTab } from '../segmented-tabs/segmented-tabs.component';
import { CatalogFileDropzoneComponent } from './catalog-file-dropzone.component';
import { CatalogImportChangesTableComponent } from './catalog-import-changes-table.component';
import { CatalogImportErrorsTableComponent } from './catalog-import-errors-table.component';
import { CatalogImportStatusBannerComponent } from './catalog-import-status-banner.component';
import { CatalogImportTotalsComponent } from './catalog-import-totals.component';

type ResultTab = 'changes' | 'errors';

@Component({
  selector: 'app-catalog-file-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CatalogFileStore],
  imports: [
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressBarModule,
    MatTooltipModule,
    SegmentedTabsComponent,
    CatalogFileDropzoneComponent,
    CatalogImportChangesTableComponent,
    CatalogImportErrorsTableComponent,
    CatalogImportStatusBannerComponent,
    CatalogImportTotalsComponent,
  ],
  host: { class: 'flex w-full max-w-[1100px] flex-col gap-4 p-4' },
  templateUrl: './catalog-file-panel.component.html',
  styles: `
    .get-file {
      --mat-button-outlined-label-text-color: #3f51b5;
      --mat-button-outlined-outline-color: #3f51b5;
      --mat-button-outlined-state-layer-color: #3f51b5;
      --mat-button-outlined-ripple-color: rgba(63, 81, 181, 0.12);
    }
    .load-ready {
      --mat-button-protected-container-color: #059669;
      --mat-button-protected-label-text-color: #fff;
    }
  `,
})
export class CatalogFilePanelComponent {
  readonly config = input.required<CatalogFileConfig>();
  readonly committed = output<void>();

  protected readonly Labels = Labels;
  protected readonly maxBytes = CATALOG_FILE_MAX_BYTES;
  protected readonly store = inject(CatalogFileStore);
  protected readonly activeTab = linkedSignal<ResultTab>(() =>
    (this.store.report()?.errors.length ?? 0) > 0 ? 'errors' : 'changes',
  );

  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly resultHeading = viewChild<ElementRef<HTMLElement>>('resultHeading');
  private readonly banner = viewChild(CatalogImportStatusBannerComponent, { read: ElementRef });

  constructor() {
    effect(() => this.store.configure(this.config()));
    effect(() => {
      if (this.store.commitCount() > 0) untracked(() => this.committed.emit());
    });
    effect(() => {
      const phase = this.store.phase();
      if (
        phase === 'clean' ||
        phase === 'invalid' ||
        phase === 'committed' ||
        phase === 'refused'
      ) {
        afterNextRender(() => this.focusResult(phase === 'refused'), { injector: this.injector });
      }
    });
  }

  protected readonly tabs = computed<SegmentTab[]>(() => {
    const report = this.store.report();
    if (!report) return [];
    const changed = report.rows.filter((r) => r.outcome !== 'UNCHANGED').length;
    const tabs: SegmentTab[] = [{ id: 'changes', label: Labels.impexTabChanges(changed) }];
    if (report.errors.length > 0) {
      tabs.push({ id: 'errors', label: Labels.impexTabErrors(report.errors.length) });
    }
    return tabs;
  });

  protected confirmLoad(): void {
    const totals = this.store.report()?.totals;
    if (!totals) return;
    const message =
      totals.removed > 0
        ? Labels.impexConfirmBodyWithRemoved(totals.created, totals.updated, totals.removed)
        : Labels.impexConfirmBody(totals.created, totals.updated);
    this.dialog
      .open<ConfirmDialogComponent, ConfirmDialogData, boolean>(ConfirmDialogComponent, {
        data: {
          title: Labels.ImpexConfirmTitle,
          message,
          confirmLabel: Labels.ImpexConfirmOk,
          cancelLabel: Labels.Cancel,
        },
      })
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((confirmed) => {
        if (confirmed) this.store.load();
      });
  }

  private focusResult(refused: boolean): void {
    const target = refused ? this.banner() : (this.resultHeading() ?? this.banner());
    target?.nativeElement.focus();
  }
}
