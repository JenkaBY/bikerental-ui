import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  Injector,
  input,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  ClientLimitsStore,
  formatLimit,
  formatUsage,
  isOverLimit,
  Labels,
  limitDimensionLabel,
} from '@bikerental/shared';
import type { ClientLimit } from '@bikerental/shared';
import {
  ClientLimitDialogComponent,
  ClientLimitDialogData,
  ClientLimitDialogMode,
} from './client-limit-dialog.component';
import { ClientLimitHistoryComponent } from './client-limit-history.component';
import { ClientUsageRecountComponent } from './client-usage-recount.component';

@Component({
  selector: 'app-client-limits',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ClientLimitsStore],
  imports: [
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatTableModule,
    MatTooltipModule,
    ClientLimitHistoryComponent,
    ClientUsageRecountComponent,
  ],
  templateUrl: './client-limits.component.html',
})
export class ClientLimitsComponent {
  readonly slug = input.required<string>();

  protected readonly Labels = Labels;
  protected readonly store = inject(ClientLimitsStore);
  protected readonly displayedColumns = [
    'dimension',
    'limit',
    'source',
    'default',
    'usage',
    'actions',
  ];
  protected readonly dimensionLabel = limitDimensionLabel;
  protected readonly formatLimit = formatLimit;
  protected readonly formatUsage = formatUsage;
  protected readonly isOverLimit = isOverLimit;

  private readonly dialog = inject(MatDialog);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    effect(() => {
      const slug = this.slug();
      untracked(() => this.store.load(slug));
    });
  }

  protected open(limit: ClientLimit, mode: ClientLimitDialogMode): void {
    this.dialog
      .open<ClientLimitDialogComponent, ClientLimitDialogData>(ClientLimitDialogComponent, {
        data: { slug: this.slug(), limit, mode },
        injector: this.injector,
        width: '480px',
      })
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }
}
