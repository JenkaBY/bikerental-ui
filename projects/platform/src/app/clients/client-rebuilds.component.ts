import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { filter, switchMap } from 'rxjs/operators';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import type { PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import {
  ApiErrorParser,
  ClientRebuildsStore,
  ConfirmDialogComponent,
  ErrorCode,
  ErrorMessageResolver,
  Labels,
  NotificationService,
  PaginatorComponent,
} from '@bikerental/shared';
import type { AnalyticsRebuildRow, ConfirmDialogData } from '@bikerental/shared';
import { RebuildStatusBadgeComponent } from './rebuild-status-badge.component';
import { RebuildResultComponent } from './rebuild-result.component';

@Component({
  selector: 'app-client-rebuilds',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ClientRebuildsStore],
  imports: [
    DatePipe,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatTooltipModule,
    PaginatorComponent,
    MatProgressBarModule,
    MatTableModule,
    RebuildStatusBadgeComponent,
    RebuildResultComponent,
  ],
  templateUrl: './client-rebuilds.component.html',
  styles: `
    :host {
      display: block;
      --mat-table-header-container-height: 36px;
    }
  `,
})
export class ClientRebuildsComponent {
  readonly slug = input.required<string>();

  protected readonly Labels = Labels;
  protected readonly store = inject(ClientRebuildsStore);
  protected readonly displayedColumns = [
    'startedAt',
    'status',
    'result',
    'requestedBy',
    'finishedAt',
    'open',
  ];

  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly notifications = inject(NotificationService);
  private readonly resolver = inject(ErrorMessageResolver);

  constructor() {
    effect(() => {
      const slug = this.slug();
      untracked(() => this.store.load(slug));
    });
  }

  protected open(row: AnalyticsRebuildRow): void {
    void this.router.navigate(['/clients', this.slug(), 'rebuilds', row.rebuild.rebuildId]);
  }

  protected onPageChange(event: PageEvent): void {
    this.store.setPage(event.pageIndex, event.pageSize);
  }

  protected start(): void {
    const slug = this.slug();
    this.dialog
      .open<ConfirmDialogComponent, ConfirmDialogData, boolean>(ConfirmDialogComponent, {
        data: {
          title: Labels.ClientRebuildConfirmTitle,
          message: Labels.ClientRebuildConfirmMessage,
          confirmLabel: Labels.ClientRebuildConfirm,
        },
      })
      .afterClosed()
      .pipe(
        filter((confirmed) => confirmed === true),
        switchMap(() => this.store.start(slug)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.notifications.success(Labels.ClientRebuildStarted);
          this.store.setPage(0, this.store.pageSize());
        },
        error: (err: unknown) => {
          const apiError = ApiErrorParser.parse(err);
          const message = this.resolver.resolve(apiError);
          if (apiError.code === ErrorCode.ANALYTICS_REBUILD_IN_PROGRESS) {
            this.notifications.warn(message);
            this.store.reload();
          } else {
            this.notifications.error(message);
          }
        },
      });
  }
}
