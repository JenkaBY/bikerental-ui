import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  Labels,
  MoneyPipe,
  REVENUE_METRIC_META,
  type Money,
  type RevenueMetricKey,
  type RevenueMetrics,
} from '@bikerental/shared';

interface RevenueBar {
  readonly key: RevenueMetricKey;
  readonly label: string;
  readonly hint: string;
  readonly value: Money | undefined;
  readonly percent: number;
  readonly color: string;
}

const BARS: readonly { key: RevenueMetricKey; label: string; color: string }[] = [
  { key: 'accruedRentalRevenue', label: Labels.AnalyticsBarAccrued, color: 'bg-indigo-700' },
  { key: 'paidRentalRevenue', label: Labels.AnalyticsBarPaid, color: 'bg-indigo-400' },
  { key: 'deferredPaidRevenue', label: Labels.AnalyticsBarDeferred, color: 'bg-indigo-200' },
  { key: 'writtenOffAmount', label: Labels.AnalyticsMetricWrittenOffAmount, color: 'bg-amber-700' },
];

@Component({
  selector: 'app-revenue-totals',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatTooltipModule, MoneyPipe],
  template: `
    <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-4 max-w-4xl">
      @if (bars().length || has('penaltyRevenue')) {
        <section class="rounded-xl border border-slate-200 bg-white p-5">
          <h3 class="m-0 mb-4 text-sm font-semibold text-slate-800">
            {{ Labels.AnalyticsRentalRevenueCard }}
          </h3>
          <div class="flex flex-col gap-3">
            @for (bar of bars(); track bar.key) {
              <div
                class="grid grid-cols-[7rem_1fr_7rem] items-center gap-4"
                [matTooltip]="bar.hint"
              >
                <span class="text-sm text-slate-600">{{ bar.label }}</span>
                <div class="h-2.5">
                  @if (bar.percent > 0) {
                    <div
                      class="h-full rounded-full"
                      [class]="bar.color"
                      [style.width]="'max(4px, ' + bar.percent + '%)'"
                    ></div>
                  }
                </div>
                <span class="text-right text-sm font-semibold text-slate-800">
                  {{ bar.value | money }}
                </span>
              </div>
            }
          </div>
          @if (has('penaltyRevenue')) {
            <div
              class="mt-4 pt-3 border-t border-slate-200 flex items-baseline justify-between"
              [matTooltip]="meta.penaltyRevenue.hint"
            >
              <span class="text-sm text-slate-600">{{ meta.penaltyRevenue.label }}</span>
              <span class="text-lg font-semibold text-slate-800">
                {{ value('penaltyRevenue') | money }}
              </span>
            </div>
          }
        </section>
      }

      @if (has('walletDeposits') || has('walletWithdrawals')) {
        <section class="rounded-xl border border-slate-200 bg-white p-5">
          <h3 class="m-0 mb-2 text-sm font-semibold text-slate-800">
            {{ Labels.AnalyticsNetWalletMovement }}
          </h3>
          <div class="text-3xl font-bold text-slate-800">{{ net() | money: true }}</div>
          <div class="mt-4 flex flex-col gap-3">
            @if (has('walletDeposits')) {
              <div
                class="flex items-baseline justify-between"
                [matTooltip]="meta.walletDeposits.hint"
              >
                <span class="text-sm text-slate-600">{{ Labels.AnalyticsDeposits }}</span>
                <span class="font-semibold text-slate-800">{{
                  value('walletDeposits') | money
                }}</span>
              </div>
            }
            @if (has('walletWithdrawals')) {
              <div
                class="flex items-baseline justify-between"
                [matTooltip]="meta.walletWithdrawals.hint"
              >
                <span class="text-sm text-slate-600">{{ Labels.AnalyticsWithdrawals }}</span>
                <span class="font-semibold text-slate-800">{{ withdrawals() | money }}</span>
              </div>
            }
          </div>
        </section>
      }
    </div>
  `,
})
export class RevenueTotalsComponent {
  readonly totals = input<RevenueMetrics | null>(null);
  readonly metricKeys = input.required<readonly RevenueMetricKey[]>();

  protected readonly Labels = Labels;
  protected readonly meta = REVENUE_METRIC_META;

  protected readonly bars = computed<RevenueBar[]>(() => {
    const visible = BARS.filter((b) => this.has(b.key));
    const max = Math.max(0, ...visible.map((b) => Math.abs(this.value(b.key)?.amount ?? 0)));
    return visible.map((b) => {
      const value = this.value(b.key);
      return {
        ...b,
        hint: REVENUE_METRIC_META[b.key].hint,
        value,
        percent: max > 0 ? (Math.abs(value?.amount ?? 0) / max) * 100 : 0,
      };
    });
  });

  protected readonly withdrawals = computed<Money | undefined>(() => {
    const w = this.value('walletWithdrawals');
    return w && { ...w, amount: w.amount === 0 ? 0 : -Math.abs(w.amount) };
  });

  protected readonly net = computed<Money | undefined>(() => {
    const d = this.has('walletDeposits') ? this.value('walletDeposits') : undefined;
    const w = this.has('walletWithdrawals') ? this.value('walletWithdrawals') : undefined;
    const base = d ?? w;
    if (!base) return undefined;
    return { ...base, amount: (d?.amount ?? 0) - Math.abs(w?.amount ?? 0) };
  });

  protected has(key: RevenueMetricKey): boolean {
    return this.metricKeys().includes(key);
  }

  protected value(key: RevenueMetricKey): Money | undefined {
    return this.totals()?.[key];
  }
}
