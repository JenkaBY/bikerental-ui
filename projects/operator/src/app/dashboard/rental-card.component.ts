import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router } from '@angular/router';
import {
  crossPointReturnName,
  CurrentPointStore,
  DurationPipe,
  EquipmentBadgeComponent,
  Labels,
  LocalTimePipe,
  mapRentalStatus,
} from '@bikerental/shared';
import type { RentalListItem } from '@bikerental/shared';

@Component({
  selector: 'app-rental-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    LocalTimePipe,
    DurationPipe,
    EquipmentBadgeComponent,
    MatButtonModule,
    MatProgressSpinnerModule,
  ],
  host: {
    '(click)': 'navigateToDetail()',
    class:
      'block cursor-pointer select-none transition-colors duration-200 rounded-lg p-3 shadow-sm border border-transparent bg-white',
    '[class.bg-amber-50]': 'isWarning()',
    '[class.border-l-4]': 'isWarning()',
    '[class.border-l-amber-400]': 'isWarning()',
  },
  template: `
    <div class="flex items-start justify-between gap-2">
      <div class="min-w-0">
        <span class="font-bold text-slate-900">{{ item().customerPhone }}</span>
        @if (item().customerName) {
          <span class="text-slate-500">&nbsp;({{ item().customerName }})</span>
        }
      </div>
      <span [class]="badgeClasses()" class="shrink-0 text-xs font-medium px-2 py-0.5 rounded-full">
        {{ statusLabel() }}
      </span>
    </div>

    @if (variant() === 'active') {
      <div class="mt-1 text-sm font-medium">
        @if (item().isOverdue) {
          <span class="text-amber-600">
            {{ Labels.OverdueBy }} {{ item().overdueMinutes | duration }}
          </span>
        } @else {
          <span class="text-slate-500">
            @if (remainingMinutes(); as mins) {
              {{ mins | duration }} {{ Labels.Remaining }}
            }
            @if (item().expectedReturnAt; as returnAt) {
              @if (remainingMinutes()) {
                &nbsp;&middot;&nbsp;
              }
              {{ returnAt | localTime: item().pickUpPointSlug }}
            }
          </span>
        }
      </div>
    }

    @if (variant() === 'history') {
      <div class="mt-1 flex items-center justify-between gap-2">
        @if (item().isDebt) {
          <span class="text-sm text-amber-600">
            {{ Labels.RentalStatusDebt }}
            @if (item().expectedReturnAt; as endedAt) {
              &nbsp;&middot;&nbsp;{{ Labels.Ended }}&nbsp;{{
                endedAt | localTime: item().pickUpPointSlug
              }}
            }
          </span>
        } @else {
          <span class="text-sm text-slate-500">
            @if (item().expectedReturnAt; as endedAt) {
              {{ Labels.Ended }}&nbsp;{{ endedAt | localTime: item().pickUpPointSlug }}
            }
          </span>
        }
        @if (canWriteOffDebt()) {
          <button
            mat-stroked-button
            class="!text-red-600 !border-red-400 !h-8 !px-3 !text-xs"
            [disabled]="isWritingOffDebt()"
            (click)="onWriteOff($event)"
          >
            @if (isWritingOffDebt()) {
              <mat-spinner diameter="16" />
            } @else {
              {{ Labels.WriteOffDebtButton }}
            }
          </button>
        }
      </div>
    }

    @if (equipment().length > 0) {
      <div class="mt-2 flex flex-wrap gap-1">
        @for (e of equipment(); track $index) {
          <app-equipment-badge
            [uid]="e.uid"
            [name]="e.name"
            [returnPointName]="e.returnPointName"
          />
        }
      </div>
    }
  `,
})
export class RentalCardComponent {
  private readonly router = inject(Router);
  private readonly pointStore = inject(CurrentPointStore);

  readonly item = input.required<RentalListItem>();

  protected readonly equipment = computed(() => {
    const { equipment, pickUpPointSlug } = this.item();
    const names = this.pointStore.nameBySlug();
    return equipment.map((e) => ({
      ...e,
      returnPointName: crossPointReturnName(e.returnPointSlug, pickUpPointSlug, names),
    }));
  });
  readonly variant = input<'active' | 'history'>('active');
  readonly isWritingOffDebt = input(false);
  readonly writeOffRequested = output<void>();
  readonly isWarning = computed(() => this.item().isOverdue || this.item().isDebt);

  protected readonly canWriteOffDebt = computed(
    () => this.variant() === 'history' && this.item().isDebt,
  );

  protected readonly Labels = Labels;

  readonly statusLabel = computed(() => mapRentalStatus(this.item().status).label);

  readonly badgeClasses = computed(() => mapRentalStatus(this.item().status).badgeClasses);

  readonly remainingMinutes = computed(() => {
    const returnAt = this.item().expectedReturnAt;
    if (!returnAt) {
      return null;
    }

    const returnTime = returnAt instanceof Date ? returnAt.getTime() : new Date(returnAt).getTime();
    const diff = Math.floor((returnTime - Date.now()) / 60_000);

    return diff > 0 ? diff : null;
  });

  protected onWriteOff(event: Event): void {
    event.stopPropagation();
    this.writeOffRequested.emit();
  }

  protected navigateToDetail(): void {
    if (this.item().status === 'DRAFT') {
      void this.router.navigate(['/rentals', this.item().id, 'edit']);
      return;
    }
    if (this.item().status === 'AWAITING_SIGNATURE') {
      void this.router.navigate(['/rentals', this.item().id, 'agreement']);
      return;
    }

    void this.router.navigate(['/rentals', this.item().id]);
  }
}
