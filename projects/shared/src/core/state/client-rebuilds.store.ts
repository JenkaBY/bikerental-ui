import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Observable, of, Subscription, timer } from 'rxjs';
import { catchError, finalize, map, switchMap, tap } from 'rxjs/operators';
import type { AnalyticsRebuildStartedResponse } from '@api-models';
import { AnalyticsService } from '../api/generated';
import { suppressErrorNotification } from '../errors/http-error-context';
import { AnalyticsRebuildMapper } from '../mappers/analytics-rebuild.mapper';
import { PageMapper } from '../mappers/page.mapper';
import {
  isRebuildRunning,
  type AnalyticsRebuildRow,
  type AnalyticsRebuildStarted,
  type AnalyticsRebuildSummary,
} from '../models/analytics-rebuild.model';
import type { Page } from '../models';
import { AccountNameResolver } from './account-name.resolver';

interface RebuildQuery {
  slug: string;
  pageIndex: number;
  pageSize: number;
}

interface RebuildPage {
  rows: AnalyticsRebuildRow[];
  totalItems: number;
}

const EMPTY_PAGE: RebuildPage = { rows: [], totalItems: 0 };
const DEFAULT_PAGE_SIZE = 20;
export const REBUILD_POLL_INTERVAL_MS = 5000;

@Injectable()
export class ClientRebuildsStore {
  private readonly service = inject(AnalyticsService);
  private readonly names = inject(AccountNameResolver);

  private readonly _query = signal<RebuildQuery | null>(null);
  private readonly _page = signal<RebuildPage>(EMPTY_PAGE);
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
  readonly pageIndex = computed(() => this._query()?.pageIndex ?? 0);
  readonly pageSize = computed(() => this._query()?.pageSize ?? DEFAULT_PAGE_SIZE);
  readonly hasRunning = computed(() => this.rows().some((r) => isRebuildRunning(r.rebuild.status)));

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.sub?.unsubscribe();
      this.pollSub?.unsubscribe();
    });
  }

  load(slug: string): void {
    if (this._query()?.slug !== slug) this._page.set(EMPTY_PAGE);
    this.fetch({ slug, pageIndex: 0, pageSize: this.pageSize() }, true);
  }

  setPage(pageIndex: number, pageSize: number): void {
    const query = this._query();
    if (query) this.fetch({ ...query, pageIndex, pageSize }, true);
  }

  reload(): void {
    const query = this._query();
    if (query) this.fetch(query, true);
  }

  start(slug: string): Observable<AnalyticsRebuildStarted> {
    this._starting.set(true);
    return this.service
      .startAnalyticsRebuild(slug, 'body', { context: suppressErrorNotification() })
      .pipe(
        map((r) =>
          AnalyticsRebuildMapper.fromStartedResponse(r as AnalyticsRebuildStartedResponse),
        ),
        tap(() => this.reload()),
        finalize(() => this._starting.set(false)),
      );
  }

  private fetch(query: RebuildQuery, showLoading: boolean): void {
    this._query.set(query);
    if (showLoading) this._loading.set(true);
    this._error.set(false);
    this.pollSub?.unsubscribe();
    this.sub?.unsubscribe();
    this.sub = this.service
      .listAnalyticsRebuilds(query.slug, { page: query.pageIndex, size: query.pageSize }, 'body', {
        context: suppressErrorNotification(),
      })
      .pipe(
        map((page) => PageMapper.fromResponse(page, AnalyticsRebuildMapper.fromSummaryResponse)),
        switchMap((page) => this.withNames(page)),
        catchError(() => {
          this._error.set(true);
          return of<RebuildPage | null>(null);
        }),
        finalize(() => this._loading.set(false)),
      )
      .subscribe((page) => {
        if (!page) return;
        this._page.set(page);
        if (this.hasRunning()) this.schedulePoll(query);
      });
  }

  private schedulePoll(query: RebuildQuery): void {
    this.pollSub = timer(REBUILD_POLL_INTERVAL_MS).subscribe(() => this.fetch(query, false));
  }

  private withNames(page: Page<AnalyticsRebuildSummary>): Observable<RebuildPage> {
    const ids = page.items.flatMap((r) => (r.requestedBy ? [r.requestedBy] : []));
    return this.names.resolve(ids).pipe(
      map((names) => ({
        rows: page.items.map((rebuild) => ({
          rebuild,
          requestedByName: rebuild.requestedBy
            ? names.get(rebuild.requestedBy) || rebuild.requestedBy
            : '—',
        })),
        totalItems: page.totalItems,
      })),
    );
  }
}
