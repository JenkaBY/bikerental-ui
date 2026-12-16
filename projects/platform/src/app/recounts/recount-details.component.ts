import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import {
  Labels,
  limitDimensionLabel,
  PageHeaderComponent,
  UsageRecountDetailsStore,
  ValueChangePipe,
} from '@bikerental/shared';
import type { UsageRecountOutcomeStatus } from '@bikerental/shared';
import { RecountStatusBadgeComponent } from './recount-status-badge.component';
import {
  OUTCOME_STATUS_CLASSES,
  OUTCOME_STATUS_LABELS,
  RECOUNT_SCOPE_LABELS,
} from './recount-labels';

@Component({
  selector: 'app-recount-details',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [UsageRecountDetailsStore],
  imports: [
    ValueChangePipe,
    DatePipe,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressBarModule,
    MatTableModule,
    PageHeaderComponent,
    RecountStatusBadgeComponent,
  ],
  templateUrl: './recount-details.component.html',
})
export class RecountDetailsComponent {
  readonly recountId = input.required<string>();

  protected readonly Labels = Labels;
  protected readonly scopeLabels = RECOUNT_SCOPE_LABELS;
  protected readonly dimensionLabel = limitDimensionLabel;
  protected readonly store = inject(UsageRecountDetailsStore);
  protected readonly displayedColumns = [
    'clientSlug',
    'dimension',
    'status',
    'usage',
    'countedAt',
    'failureReason',
  ];

  private readonly router = inject(Router);

  constructor() {
    effect(() => {
      const recountId = this.recountId();
      untracked(() => this.store.load(recountId));
    });
  }

  protected outcomeLabel(status: UsageRecountOutcomeStatus): string {
    return OUTCOME_STATUS_LABELS[status];
  }

  protected outcomeClass(status: UsageRecountOutcomeStatus): string {
    return OUTCOME_STATUS_CLASSES[status];
  }

  protected reload(): void {
    this.store.load(this.recountId());
  }

  protected back(): void {
    void this.router.navigate(['/recounts']);
  }
}
