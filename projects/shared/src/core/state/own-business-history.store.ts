import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Observable, of, Subscription } from 'rxjs';
import { catchError, finalize, map, switchMap } from 'rxjs/operators';
import type { ClientChangeResponse, UserResponse } from '@api-models';
import { ClientsService, UsersService } from '../api/generated';
import { suppressErrorNotification } from '../errors/http-error-context';
import { ClientChangeMapper } from '../mappers/client-change.mapper';
import {
  ADMINISTRATOR_FIELD,
  type ClientChange,
  type OwnBusinessHistoryQuery,
} from '../models/client-change.model';
import { TimeZoneStore } from './time-zone.store';

interface ClientChangePageResponse {
  items?: ClientChangeResponse[];
  totalItems?: number;
}

interface HistoryPage {
  changes: readonly ClientChange[];
  names: ReadonlyMap<string, string>;
  totalItems: number;
}

const EMPTY_PAGE: HistoryPage = { changes: [], names: new Map(), totalItems: 0 };
const DEFAULT_PAGE_SIZE = 20;

@Injectable()
export class OwnBusinessHistoryStore {
  private readonly service = inject(ClientsService);
  private readonly usersService = inject(UsersService);
  private readonly timeZones = inject(TimeZoneStore);

  private readonly _query = signal<OwnBusinessHistoryQuery | null>(null);
  private readonly _page = signal<HistoryPage>(EMPTY_PAGE);
  private readonly _loading = signal(false);
  private readonly _error = signal(false);
  private sub?: Subscription;

  readonly changes = computed(() => this._page().changes);
  readonly userNames = computed(() => this._page().names);
  readonly totalItems = computed(() => this._page().totalItems);
  readonly loading = computed(() => this._loading());
  readonly error = computed(() => this._error());
  readonly pageIndex = computed(() => this._query()?.pageIndex ?? 0);
  readonly pageSize = computed(() => this._query()?.pageSize ?? DEFAULT_PAGE_SIZE);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.sub?.unsubscribe());
  }

  search(query: OwnBusinessHistoryQuery): void {
    this._query.set(query);
    this.fetch(query);
  }

  reload(): void {
    const query = this._query();
    if (query) this.fetch(query);
  }

  private fetch(query: OwnBusinessHistoryQuery): void {
    this.sub?.unsubscribe();
    this._loading.set(true);
    this._error.set(false);
    this.sub = this.service
      .listOwnClientChanges(
        {
          kind: query.kind ? [query.kind] : undefined,
          from: query.from ? this.timeZones.startOfDay(query.from).toISOString() : undefined,
          to: query.to ? this.timeZones.startOfNextDay(query.to).toISOString() : undefined,
        },
        { page: query.pageIndex, size: query.pageSize },
        'body',
        { context: suppressErrorNotification() },
      )
      .pipe(
        map((response) => response as unknown as ClientChangePageResponse),
        switchMap((response) => this.withNames(response)),
        catchError(() => {
          this._error.set(true);
          return of<HistoryPage | null>(null);
        }),
        finalize(() => this._loading.set(false)),
      )
      .subscribe((page) => {
        if (page) this._page.set(page);
      });
  }

  private withNames(response: ClientChangePageResponse): Observable<HistoryPage> {
    const changes = (response.items ?? []).map(ClientChangeMapper.fromResponse);
    const totalItems = response.totalItems ?? 0;
    const ids = [...new Set(changes.flatMap(userIdsOf))];
    const users$ = ids.length
      ? this.usersService
          .list(ids, 'body', { context: suppressErrorNotification() })
          .pipe(catchError(() => of<UserResponse[]>([])))
      : of<UserResponse[]>([]);

    return users$.pipe(map((users) => ({ changes, totalItems, names: toNameMap(users) })));
  }
}

function userIdsOf(change: ClientChange): string[] {
  const administrators = change.changes
    .filter((c) => c.field === ADMINISTRATOR_FIELD)
    .flatMap((c) => [c.previousValue, c.newValue]);
  return [change.changedBy, ...administrators].filter((id): id is string => !!id);
}

function toNameMap(users: readonly UserResponse[]): ReadonlyMap<string, string> {
  return new Map(
    users.flatMap((u): [string, string][] => {
      const name = u.displayName || u.username;
      return u.id && name ? [[u.id, name]] : [];
    }),
  );
}
