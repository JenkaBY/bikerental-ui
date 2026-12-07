import { computed, inject, Injectable, signal } from '@angular/core';
import { of, Subscription } from 'rxjs';
import { catchError, finalize, map } from 'rxjs/operators';
import { SubscriptionLimitsService } from '../api/generated';
import { suppressErrorNotification } from '../errors/http-error-context';
import { SubscriptionLimitMapper } from '../mappers/subscription-limit.mapper';
import type { LimitDimension, UsageItem } from '../models/subscription-limit.model';
import { Labels } from '../../shared/constant/labels';

@Injectable()
export class UsageStore {
  private readonly service = inject(SubscriptionLimitsService);

  private readonly _items = signal<readonly UsageItem[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal(false);
  private sub?: Subscription;

  readonly items = computed(() => this._items());
  readonly loading = computed(() => this._loading());
  readonly error = computed(() => this._error());

  isBlocked(dimension: LimitDimension): boolean {
    const item = this.find(dimension);
    return !!item && item.limit !== null && item.usage >= item.limit;
  }

  blockReason(dimension: LimitDimension): string {
    const item = this.find(dimension);
    if (!item || item.limit === null || item.usage < item.limit) return '';
    return Labels.LimitReachedHint(item.usage, item.limit);
  }

  private find(dimension: LimitDimension): UsageItem | undefined {
    return this._items().find((item) => item.dimension === dimension);
  }

  load(): void {
    this._loading.set(true);
    this._error.set(false);
    this.sub?.unsubscribe();
    this.sub = this.service
      .getUsage('body', { context: suppressErrorNotification() })
      .pipe(
        map((response) => (response.limits ?? []).map(SubscriptionLimitMapper.usageFromResponse)),
        catchError(() => {
          this._error.set(true);
          return of<UsageItem[] | null>(null);
        }),
        finalize(() => this._loading.set(false)),
      )
      .subscribe((items) => {
        if (items) this._items.set(items);
      });
  }
}
