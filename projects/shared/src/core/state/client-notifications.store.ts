import { computed, inject, Injectable, signal } from '@angular/core';
import { of, Subscription } from 'rxjs';
import { catchError, finalize, map } from 'rxjs/operators';
import type { NotificationResponse } from '@api-models';
import { ClientsService } from '../api/generated';
import { suppressErrorNotification } from '../errors/http-error-context';
import { ClientNotificationMapper } from '../mappers/client-notification.mapper';
import type { ClientNotification } from '../models/client-notification.model';

interface ClientNotificationPageResponse {
  items?: NotificationResponse[];
  totalItems?: number;
}

interface ClientNotificationPage {
  rows: ClientNotification[];
  totalItems: number;
}

interface ClientNotificationQuery {
  slug: string;
  pageIndex: number;
  pageSize: number;
}

const EMPTY_PAGE: ClientNotificationPage = { rows: [], totalItems: 0 };
const DEFAULT_PAGE_SIZE = 20;

@Injectable()
export class ClientNotificationsStore {
  private readonly service = inject(ClientsService);

  private readonly _query = signal<ClientNotificationQuery | null>(null);
  private readonly _page = signal<ClientNotificationPage>(EMPTY_PAGE);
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

  private fetch(query: ClientNotificationQuery): void {
    this._query.set(query);
    this._loading.set(true);
    this._error.set(false);
    this.sub?.unsubscribe();
    this.sub = this.service
      .listClientNotifications(
        query.slug,
        { page: query.pageIndex, size: query.pageSize },
        'body',
        {
          context: suppressErrorNotification(),
        },
      )
      .pipe(
        map((response) => toPage(response as unknown as ClientNotificationPageResponse)),
        catchError(() => {
          this._error.set(true);
          return of<ClientNotificationPage | null>(null);
        }),
        finalize(() => this._loading.set(false)),
      )
      .subscribe((page) => {
        if (page) this._page.set(page);
      });
  }
}

function toPage(response: ClientNotificationPageResponse): ClientNotificationPage {
  return {
    rows: (response.items ?? []).map(ClientNotificationMapper.fromResponse),
    totalItems: response.totalItems ?? 0,
  };
}
