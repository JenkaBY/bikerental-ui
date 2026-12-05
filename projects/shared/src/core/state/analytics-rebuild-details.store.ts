import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Observable, of, Subscription, timer } from 'rxjs';
import { catchError, map, switchMap, takeWhile } from 'rxjs/operators';
import { AnalyticsService } from '../api/generated';
import { ApiErrorParser } from '../errors/api-error.parser';
import { ErrorMessageResolver } from '../errors/error-message.resolver';
import { suppressErrorNotification } from '../errors/http-error-context';
import { AnalyticsRebuildMapper } from '../mappers/analytics-rebuild.mapper';
import { isRebuildRunning, type AnalyticsRebuildDetails } from '../models/analytics-rebuild.model';
import { AccountNameResolver } from './account-name.resolver';
import { REBUILD_POLL_INTERVAL_MS } from './client-rebuilds.store';

type DetailsResult =
  | { kind: 'ok'; rebuild: AnalyticsRebuildDetails }
  | { kind: 'error'; message: string };

@Injectable()
export class AnalyticsRebuildDetailsStore {
  private readonly service = inject(AnalyticsService);
  private readonly names = inject(AccountNameResolver);
  private readonly resolver = inject(ErrorMessageResolver);

  private readonly _rebuild = signal<AnalyticsRebuildDetails | null>(null);
  private readonly _requestedByName = signal<string | null>(null);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private sub?: Subscription;

  readonly rebuild = computed(() => this._rebuild());
  readonly requestedByName = computed(() => this._requestedByName());
  readonly loading = computed(() => this._loading());
  readonly error = computed(() => this._error());
  readonly running = computed(() => {
    const rebuild = this._rebuild();
    return rebuild ? isRebuildRunning(rebuild.status) : false;
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.sub?.unsubscribe());
  }

  load(slug: string, rebuildId: string): void {
    this.sub?.unsubscribe();
    if (this._rebuild()?.rebuildId !== rebuildId) {
      this._rebuild.set(null);
      this._requestedByName.set(null);
    }
    this._loading.set(true);
    this._error.set(null);
    this.sub = timer(0, REBUILD_POLL_INTERVAL_MS)
      .pipe(
        switchMap(() => this.fetch(slug, rebuildId)),
        takeWhile(
          (result) => result.kind === 'ok' && isRebuildRunning(result.rebuild.status),
          true,
        ),
      )
      .subscribe((result) => {
        this._loading.set(false);
        if (result.kind === 'error') {
          this._error.set(result.message);
          return;
        }
        this._rebuild.set(result.rebuild);
        this.resolveName(result.rebuild.requestedBy);
      });
  }

  private fetch(slug: string, rebuildId: string): Observable<DetailsResult> {
    return this.service
      .getAnalyticsRebuild(slug, rebuildId, 'body', { context: suppressErrorNotification() })
      .pipe(
        map(
          (r): DetailsResult => ({
            kind: 'ok',
            rebuild: AnalyticsRebuildMapper.fromDetailsResponse(r),
          }),
        ),
        catchError((err: unknown) =>
          of<DetailsResult>({
            kind: 'error',
            message: this.resolver.resolve(ApiErrorParser.parse(err)),
          }),
        ),
      );
  }

  private resolveName(id: string | null): void {
    if (!id || this._requestedByName()) return;
    this.names.resolve([id]).subscribe((names) => this._requestedByName.set(names.get(id) || id));
  }
}
