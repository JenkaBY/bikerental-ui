import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  FixedMoneyPipe,
  Labels,
  pointDepositedToBankTitle,
  type Money,
  type PointMoneySummary,
} from '@bikerental/shared';

@Component({
  selector: 'app-point-money-summary-cards',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FixedMoneyPipe],
  template: `
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="md:col-span-2 p-4 border border-slate-200 rounded-lg bg-white">
        <div class="text-sm text-slate-500">{{ labels.PointSummaryNotInBank }}</div>
        <div class="text-3xl font-semibold text-slate-800 tabular-nums">
          {{ notInBank() | fixedMoney }}
        </div>
        @if (shares(); as bar) {
          <div class="flex h-2 rounded-full overflow-hidden mt-3 bg-slate-100">
            <div class="bg-indigo-600" [style.width.%]="bar.cash"></div>
            <div class="bg-amber-500" [style.width.%]="bar.terminal"></div>
          </div>
        }
        <div class="flex flex-wrap gap-x-6 gap-y-1 mt-3 text-sm text-slate-600 tabular-nums">
          <span class="inline-flex items-center gap-2">
            <span class="inline-block w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
            {{ labels.PointSummaryDrawers }}
            <strong class="text-slate-800">{{ summary().cash | fixedMoney }}</strong>
          </span>
          <span class="inline-flex items-center gap-2">
            <span class="inline-block w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            {{ labels.PointSummaryTerminals }}
            <strong class="text-slate-800">{{ summary().terminal | fixedMoney }}</strong>
          </span>
        </div>
      </div>
      <div class="p-4 border border-indigo-100 rounded-lg bg-indigo-50">
        <div class="text-sm text-slate-600">{{ depositedTitle() }}</div>
        <div class="text-3xl font-semibold text-slate-800 tabular-nums">
          {{ summary().deposited | fixedMoney }}
        </div>
        <div class="mt-3 text-sm text-slate-600 tabular-nums">
          <div>
            {{ labels.PointSummaryCollections }}
            <span class="text-slate-800">{{ summary().collected | fixedMoney }}</span>
          </div>
          <div>
            {{ labels.PointSummarySettlements }}
            <span class="text-slate-800">{{ summary().terminalSettled | fixedMoney }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class PointMoneySummaryCardsComponent {
  protected readonly labels = Labels;

  readonly summary = input.required<PointMoneySummary>();

  protected readonly depositedTitle = computed(() =>
    pointDepositedToBankTitle(this.summary().monthName),
  );

  protected readonly notInBank = computed<Money | null>(() => {
    const { cash, terminal } = this.summary();
    if (!cash && !terminal) return null;
    return {
      amount: (cash?.amount ?? 0) + (terminal?.amount ?? 0),
      currency: (cash ?? terminal)?.currency ?? '',
    };
  });

  protected readonly shares = computed(() => {
    const cash = Math.max(this.summary().cash?.amount ?? 0, 0);
    const terminal = Math.max(this.summary().terminal?.amount ?? 0, 0);
    const total = cash + terminal;
    if (total <= 0) return null;
    return { cash: (cash / total) * 100, terminal: (terminal / total) * 100 };
  });
}
