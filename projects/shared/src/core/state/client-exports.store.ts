import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { HttpResponse, HttpStatusCode } from '@angular/common/http';
import { Observable, of, Subscription } from 'rxjs';
import { catchError, finalize, map, switchMap } from 'rxjs/operators';
import type {
  ClientExportListResponse,
  ClientExportStartedResponse,
  RequestClientExportRequest,
} from '@api-models';
import { ClientExportsService } from '../api/generated';
import { suppressErrorNotification } from '../errors/http-error-context';
import { ClientExportMapper } from '../mappers/client-export.mapper';
import {
  CLIENT_EXPORT_CHANNELS,
  type ClientExport,
  type ClientExportRow,
  type ClientExportStarted,
} from '../models/client-export.model';
import { AccountNameResolver } from './account-name.resolver';

@Injectable()
export class ClientExportsStore {
  private readonly service = inject(ClientExportsService);
  private readonly names = inject(AccountNameResolver);

  private readonly _slug = signal<string | null>(null);
  private readonly _rows = signal<ClientExportRow[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal(false);
  private readonly _requesting = signal(false);
  private sub?: Subscription;

  readonly rows = computed(() => this._rows());
  readonly loading = computed(() => this._loading());
  readonly error = computed(() => this._error());
  readonly requesting = computed(() => this._requesting());

  constructor() {
    inject(DestroyRef).onDestroy(() => this.sub?.unsubscribe());
  }

  load(slug: string | null): void {
    if (this._slug() !== slug) this._rows.set([]);
    this._slug.set(slug);
    this.fetch();
  }

  reload(): void {
    this.fetch();
  }

  request(): Observable<ClientExportStarted> {
    const slug = this._slug();
    const body: RequestClientExportRequest = { channels: [...CLIENT_EXPORT_CHANNELS] };
    const options = { context: suppressErrorNotification() };
    const request$ = slug
      ? this.service.requestClientExportByPlatform(slug, body, 'response', options)
      : this.service.requestClientExport(body, 'response', options);
    this._requesting.set(true);
    return request$.pipe(
      map((response: HttpResponse<ClientExportStartedResponse>) =>
        ClientExportMapper.fromStartedResponse(
          response.body ?? {},
          response.status === HttpStatusCode.Ok,
        ),
      ),
      finalize(() => this._requesting.set(false)),
    );
  }

  private fetch(): void {
    const slug = this._slug();
    const options = { context: suppressErrorNotification() };
    const list$: Observable<ClientExportListResponse> = slug
      ? this.service.getClientExportsByPlatform(slug, 'body', options)
      : this.service.getClientExports('body', options);
    this._loading.set(true);
    this._error.set(false);
    this.sub?.unsubscribe();
    this.sub = list$
      .pipe(
        map((r) => (r.items ?? []).map(ClientExportMapper.fromResponse)),
        map((items) => items.sort((a, b) => b.requestedAt.getTime() - a.requestedAt.getTime())),
        switchMap((items) => this.withNames(items)),
        catchError(() => {
          this._error.set(true);
          return of<ClientExportRow[] | null>(null);
        }),
        finalize(() => this._loading.set(false)),
      )
      .subscribe((rows) => {
        if (rows) this._rows.set(rows);
      });
  }

  private withNames(items: ClientExport[]): Observable<ClientExportRow[]> {
    const ids = items.flatMap((e) => (e.requestedBy ? [e.requestedBy] : []));
    return this.names.resolve(ids).pipe(
      map((names) =>
        items.map((item) => ({
          export: item,
          requestedByName: item.requestedBy ? names.get(item.requestedBy) || item.requestedBy : '—',
        })),
      ),
    );
  }
}
