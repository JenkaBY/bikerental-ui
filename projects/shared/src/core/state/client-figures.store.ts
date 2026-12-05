import { computed, inject, Injectable, signal } from '@angular/core';
import { EMPTY, Observable, Subscription } from 'rxjs';
import { expand, finalize, map, reduce } from 'rxjs/operators';
import { AnalyticsService, ClientsService } from '../api/generated';
import { ApiErrorParser } from '../errors/api-error.parser';
import type { ApiError } from '../errors/api-error.model';
import { suppressErrorNotification } from '../errors/http-error-context';
import { ClientFiguresMapper } from '../mappers/client-figures.mapper';
import { ClientMapper } from '../mappers/client.mapper';
import { PageMapper } from '../mappers/page.mapper';
import type {
  ClientFiguresQuery,
  ClientFiguresRow,
  ClientFiguresSummary,
  ClientOption,
} from '../models/client-figures.model';
import type { ClientSummary } from '../models/client.model';
import type { Page } from '../models';

const CLIENT_PAGE_SIZE = 100;

@Injectable()
export class ClientFiguresStore {
  private readonly analytics = inject(AnalyticsService);
  private readonly clients = inject(ClientsService);

  private readonly _summary = signal<ClientFiguresSummary | null>(null);
  private readonly _options = signal<ClientOption[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<ApiError | null>(null);
  private sub?: Subscription;

  readonly options = computed(() => this._options());
  readonly loading = computed(() => this._loading());
  readonly error = computed(() => this._error());
  readonly summary = computed(() => this._summary());
  readonly rows = computed<ClientFiguresRow[]>(() => {
    const summary = this._summary();
    if (!summary) return [];
    const bySlug = new Map(this._options().map((o) => [o.slug, o]));
    return summary.clients.map((figures) => {
      const option = bySlug.get(figures.clientSlug);
      return {
        figures,
        displayName: option?.displayName ?? figures.clientSlug,
        status: option?.status ?? null,
      };
    });
  });

  loadOptions(): void {
    this.fetchClientPage(0)
      .pipe(
        expand((page) =>
          (page.index + 1) * CLIENT_PAGE_SIZE < page.totalItems
            ? this.fetchClientPage(page.index + 1)
            : EMPTY,
        ),
        reduce((all, page) => [...all, ...page.items], [] as ClientSummary[]),
        map((items) =>
          items
            .map((c) => ({ slug: c.slug, displayName: c.displayName, status: c.status }))
            .sort((a, b) => a.displayName.localeCompare(b.displayName)),
        ),
      )
      .subscribe({ next: (options) => this._options.set(options), error: () => undefined });
  }

  load(query: ClientFiguresQuery): void {
    this.sub?.unsubscribe();
    this._loading.set(true);
    this._error.set(null);
    this.sub = this.analytics
      .getClientSummaries(ClientFiguresMapper.toFilterParams(query), 'body', {
        context: suppressErrorNotification(),
      })
      .pipe(
        map((r) => ClientFiguresMapper.fromResponse(r, query)),
        finalize(() => this._loading.set(false)),
      )
      .subscribe({
        next: (summary) => this._summary.set(summary),
        error: (err: unknown) => {
          this._summary.set(null);
          this._error.set(ApiErrorParser.parse(err));
        },
      });
  }

  private fetchClientPage(index: number): Observable<Page<ClientSummary> & { index: number }> {
    return this.clients
      .listClients({ page: index, size: CLIENT_PAGE_SIZE }, undefined, undefined, 'body', {
        context: suppressErrorNotification(),
      })
      .pipe(
        map((page) => ({
          ...PageMapper.fromResponse(page, ClientMapper.fromSummaryResponse),
          index,
        })),
      );
  }
}
