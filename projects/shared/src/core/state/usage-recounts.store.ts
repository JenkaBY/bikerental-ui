import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Observable, of, Subscription, timer } from 'rxjs';
import { catchError, finalize, map, switchMap } from 'rxjs/operators';
import type {
  PageRequest,
  UsageRecountStartedResponse,
  UsageRecountSummaryResponse,
} from '@api-models';
import { SubscriptionLimitsService } from '../api/generated';
import { suppressErrorNotification } from '../errors/http-error-context';
import { PageMapper } from '../mappers/page.mapper';
import { UsageRecountMapper } from '../mappers/usage-recount.mapper';
import {
  isUsageRecountRunning,
  type UsageRecountRow,
  type UsageRecountStarted,
  type UsageRecountSummary,
} from '../models/usage-recount.model';
import type { Page } from '../models';
import { AccountNameResolver } from './account-name.resolver';

interface UsageRecountPageResponse {
  items?: UsageRecountSummaryResponse[];
  totalItems?: number;
  pageRequest?: PageRequest;
}

interface RecountQuery {
  pageIndex: number;
  pageSize: number;
}

interface RecountPage {
  rows: UsageRecountRow[];
  totalItems: number;
}

const EMPTY_PAGE: RecountPage = { rows: [], totalItems: 0 };
const DEFAULT_PAGE_SIZE = 20;
export const USAGE_RECOUNT_POLL_INTERVAL_MS = 3000;

@Injectable()
export class UsageRecountsStore {
  private readonly service = inject(SubscriptionLimitsService);
  private readonly names = inject(AccountNameResolver);

  private readonly _query = signal<RecountQuery>({ pageIndex: 0, pageSize: DEFAULT_PAGE_SIZE });
  private readonly _page = signal<RecountPage>(EMPTY_PAGE);
  private readonly _loading = signal(false);
  private readonly _error = signal(false);
  private readonly _starting = signal(false);
  private sub?: Subscription;
  private pollSub?: Subscription;

  readonly rows = computed(() => this._page().rows);
  readonly totalItems = computed(() => this._page().totalItems);
  readonly loading = computed(() => this._loading());
  readonly error = computed(() => this._error());
  readonly starting = computed(() => this._starting());
  readonly pageIndex = computed(() => this._query().pageIndex);
  readonly pageSize = computed(() => this._query().pageSize);
  readonly hasRunning = computed(() =>
    this.rows().some((r) => isUsageRecountRunning(r.recount.status)),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.sub?.unsubscribe();
      this.pollSub?.unsubscribe();
    });
  }

  load(): void {
    this.fetch({ pageIndex: 0, pageSize: this.pageSize() }, true);
  }

  setPage(pageIndex: number, pageSize: number): void {
    this.fetch({ pageIndex, pageSize }, true);
  }

  reload(): void {
    this.fetch(this._query(), true);
  }

  start(clients: readonly string[]): Observable<UsageRecountStarted> {
    this._starting.set(true);
    return this.service
      .startUsageRecount(UsageRecountMapper.toRequest(clients), 'body', {
        context: suppressErrorNotification(),
      })
      .pipe(
        map((r) => UsageRecountMapper.fromStartedResponse(r as UsageRecountStartedResponse)),
        finalize(() => this._starting.set(false)),
      );
  }

  private fetch(query: RecountQuery, showLoading: boolean): void {
    this._query.set(query);
    if (showLoading) this._loading.set(true);
    this._error.set(false);
    this.pollSub?.unsubscribe();
    this.sub?.unsubscribe();
    this.sub = this.service
      .listUsageRecounts({ page: query.pageIndex, size: query.pageSize }, 'body', {
        context: suppressErrorNotification(),
      })
      .pipe(
        map((response) =>
          PageMapper.fromResponse(
            response as unknown as UsageRecountPageResponse,
            UsageRecountMapper.fromSummaryResponse,
          ),
        ),
        switchMap((page) => this.withNames(page)),
        catchError(() => {
          this._error.set(true);
          return of<RecountPage | null>(null);
        }),
        finalize(() => this._loading.set(false)),
      )
      .subscribe((page) => {
        if (!page) return;
        this._page.set(page);
        if (this.hasRunning()) this.schedulePoll(query);
      });
  }

  private schedulePoll(query: RecountQuery): void {
    this.pollSub = timer(USAGE_RECOUNT_POLL_INTERVAL_MS).subscribe(() => this.fetch(query, false));
  }

  private withNames(page: Page<UsageRecountSummary>): Observable<RecountPage> {
    const ids = page.items.flatMap((r) => (r.requestedBy ? [r.requestedBy] : []));
    return this.names.resolve(ids).pipe(
      map((names) => ({
        rows: page.items.map((recount) => ({
          recount,
          requestedByName: recount.requestedBy
            ? names.get(recount.requestedBy) || recount.requestedBy
            : '—',
        })),
        totalItems: page.totalItems,
      })),
    );
  }
}
