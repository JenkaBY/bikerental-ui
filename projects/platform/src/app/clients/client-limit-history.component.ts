import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import type { PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import {
  ClientLimitHistoryStore,
  formatLimit,
  Labels,
  limitDimensionLabel,
  PaginatorComponent,
  ValueChangePipe,
} from '@bikerental/shared';
import type { LimitStanding } from '@bikerental/shared';

@Component({
  selector: 'app-client-limit-history',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ClientLimitHistoryStore],
  imports: [
    ValueChangePipe,
    DatePipe,
    MatButtonModule,
    MatProgressBarModule,
    MatTableModule,
    PaginatorComponent,
  ],
  templateUrl: './client-limit-history.component.html',
})
export class ClientLimitHistoryComponent {
  readonly slug = input.required<string>();
  readonly version = input<number>(0);

  protected readonly Labels = Labels;
  protected readonly store = inject(ClientLimitHistoryStore);
  protected readonly displayedColumns = ['changedAt', 'change', 'author'];
  protected readonly dimensionLabel = limitDimensionLabel;

  constructor() {
    effect(() => {
      const slug = this.slug();
      this.version();
      untracked(() => this.store.load(slug));
    });
  }

  protected standing(s: LimitStanding): string {
    if (s.kind === 'VALUE') return formatLimit(s.value);
    return s.value === undefined
      ? Labels.LimitStandingDefault
      : Labels.LimitStandingDefaultOf(formatLimit(s.value));
  }

  protected onPageChange(event: PageEvent): void {
    this.store.setPage(event.pageIndex, event.pageSize);
  }
}
