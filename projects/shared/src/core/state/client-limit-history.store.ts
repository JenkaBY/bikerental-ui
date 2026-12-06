import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, of, Subscription } from 'rxjs';
import { catchError, finalize, map, switchMap } from 'rxjs/operators';
import type { LimitChangeResponse, PageRequest } from '@api-models';
import { SubscriptionLimitsService } from '../api/generated';
import { suppressErrorNotification } from '../errors/http-error-context';
import { SubscriptionLimitMapper } from '../mappers/subscription-limit.mapper';
import type { LimitChangeRow } from '../models/subscription-limit.model';
import { Labels } from '../../shared/constant/labels';
import { AccountNameResolver } from './account-name.resolver';

interface LimitChangePageResponse {
  items?: LimitChangeResponse[];
  totalItems?: number;
  pageRequest?: PageRequest;
}

interface LimitChangePage {
  rows: LimitChangeRow[];
  totalItems: number;
}

interface LimitChangeQuery {
  slug: string;
  pageIndex: number;
  pageSize: number;
}

const EMPTY_PAGE: LimitChangePage = { rows: [], totalItems: 0 };
const DEFAULT_PAGE_SIZE = 10;

@Injectable()
export class ClientLimitHistoryStore {
  private readonly service = inject(SubscriptionLimitsService);
  private readonly names = inject(AccountNameResolver);

  private readonly _query = signal<LimitChangeQuery | null>(null);
  private readonly _page = signal<LimitChangePage>(EMPTY_PAGE);
  private readonly _loading = signal(false);
  private readonly _error = signal(false);
  private sub?: Subscription;

  readonly rows = computed(() => this._page().rows);
  readonly totalItems = computed(() => this._page().totalItems);
  readonly loading = computed(() => this._loading());
  readonly error = computed(() => this._error());
  readonly pageIndex = computed(() => this._query()?.pageIndex ?? 0);
  readonly pageSize = computed(() => this._query()?.pageSize ?? DEFAULT_PAGE_SIZE);

  load(slug: string): void {
    if (this._query()?.slug !== slug) this._page.set(EMPTY_PAGE);
    this.fetch({ slug, pageIndex: 0, pageSize: this.pageSize() });
  }

  setPage(pageIndex: number, pageSize: number): void {
    const query = this._query();
    if (query) this.fetch({ ...query, pageIndex, pageSize });
  }

  reload(): void {
    const query = this._query();
    if (query) this.fetch(query);
  }

  private fetch(query: LimitChangeQuery): void {
    this._query.set(query);
    this._loading.set(true);
    this._error.set(false);
    this.sub?.unsubscribe();
    this.sub = this.service
      .listClientLimitChanges(query.slug, { page: query.pageIndex, size: query.pageSize }, 'body', {
        context: suppressErrorNotification(),
      })
      .pipe(
        map((response) => response as unknown as LimitChangePageResponse),
        switchMap((response) => this.withAuthors(response)),
        catchError(() => {
          this._error.set(true);
          return of<LimitChangePage | null>(null);
        }),
        finalize(() => this._loading.set(false)),
      )
      .subscribe((page) => {
        if (page) this._page.set(page);
      });
  }

  private withAuthors(response: LimitChangePageResponse): Observable<LimitChangePage> {
    const changes = (response.items ?? []).map(SubscriptionLimitMapper.changeFromResponse);
    const ids = [...new Set(changes.flatMap((c) => (c.changedBy ? [c.changedBy] : [])))];
    return this.names.resolve(ids).pipe(
      map((names) => ({
        rows: changes.map((change) => ({
          change,
          author: change.changedBy
            ? names.get(change.changedBy) || change.changedBy
            : Labels.ClientHistorySystemAuthor,
        })),
        totalItems: response.totalItems ?? 0,
      })),
    );
  }
}
