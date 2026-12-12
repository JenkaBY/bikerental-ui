import { computed, inject, Injectable, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { finalize, map } from 'rxjs/operators';
import { AnalyticsService } from '../api/generated';
import { ApiErrorParser } from '../errors/api-error.parser';
import type { ApiError } from '../errors/api-error.model';
import { suppressErrorNotification } from '../errors/http-error-context';
import { ClientFiguresMapper } from '../mappers/client-figures.mapper';
import type { ClientFiguresQuery, ClientFiguresSummary } from '../models/client-figures.model';

@Injectable()
export class ClientFiguresStore {
  private readonly analytics = inject(AnalyticsService);

  private readonly _summary = signal<ClientFiguresSummary | null>(null);
  private readonly _loading = signal(false);
  private readonly _error = signal<ApiError | null>(null);
  private sub?: Subscription;

  readonly loading = computed(() => this._loading());
  readonly error = computed(() => this._error());
  readonly summary = computed(() => this._summary());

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
}
