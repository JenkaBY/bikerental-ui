import { ChangeDetectionStrategy, Component, DestroyRef, inject, Injector } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { Labels, NotificationService, UsageRecountsStore } from '@bikerental/shared';
import type { UsageRecountRow, UsageRecountScope, UsageRecountStarted } from '@bikerental/shared';
import { RecountStatusBadgeComponent } from './recount-status-badge.component';
import { RecountStartDialogComponent } from './recount-start-dialog.component';
import { RECOUNT_SCOPE_LABELS } from './recount-labels';

@Component({
  selector: 'app-recounts-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [UsageRecountsStore],
  imports: [
    DatePipe,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatPaginatorModule,
    MatProgressBarModule,
    MatTableModule,
    RecountStatusBadgeComponent,
  ],
  templateUrl: './recounts-list.component.html',
})
export class RecountsListComponent {
  protected readonly Labels = Labels;
  protected readonly store = inject(UsageRecountsStore);
  protected readonly displayedColumns = [
    'requestedAt',
    'status',
    'scope',
    'recounted',
    'failed',
    'pending',
    'requestedBy',
    'open',
  ];

  private readonly dialog = inject(MatDialog);
  private readonly injector = inject(Injector);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly notifications = inject(NotificationService);

  constructor() {
    this.store.load();
  }

  protected scopeLabel(scope: UsageRecountScope): string {
    return RECOUNT_SCOPE_LABELS[scope];
  }

  protected open(row: UsageRecountRow): void {
    void this.router.navigate(['/recounts', row.recount.recountId]);
  }

  protected onPageChange(event: PageEvent): void {
    this.store.setPage(event.pageIndex, event.pageSize);
  }

  protected start(): void {
    this.dialog
      .open<RecountStartDialogComponent, void, UsageRecountStarted>(RecountStartDialogComponent, {
        injector: this.injector,
        width: '560px',
      })
      .afterClosed()
      .pipe(
        filter((started): started is UsageRecountStarted => !!started),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((started) => {
        this.notifications.success(Labels.UsageRecountStarted);
        void this.router.navigate(['/recounts', started.recountId]);
      });
  }
}
