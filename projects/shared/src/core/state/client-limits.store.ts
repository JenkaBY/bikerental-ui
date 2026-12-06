import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, of, Subscription } from 'rxjs';
import { catchError, finalize, map, tap } from 'rxjs/operators';
import { SubscriptionLimitsService } from '../api/generated';
import { suppressErrorNotification } from '../errors/http-error-context';
import { SubscriptionLimitMapper } from '../mappers/subscription-limit.mapper';
import type { ClientLimit, LimitDimension, LimitWrite } from '../models/subscription-limit.model';

@Injectable()
export class ClientLimitsStore {
  private readonly service = inject(SubscriptionLimitsService);

  private readonly _slug = signal<string | null>(null);
  private readonly _limits = signal<readonly ClientLimit[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal(false);
  private readonly _saving = signal(false);
  private readonly _version = signal(0);
  private sub?: Subscription;

  readonly limits = computed(() => this._limits());
  readonly loading = computed(() => this._loading());
  readonly error = computed(() => this._error());
  readonly saving = computed(() => this._saving());
  readonly version = computed(() => this._version());

  load(slug: string): void {
    if (this._slug() !== slug) this._limits.set([]);
    this._slug.set(slug);
    this._loading.set(true);
    this._error.set(false);
    this.sub?.unsubscribe();
    this.sub = this.service
      .getClientLimits(slug, 'body', { context: suppressErrorNotification() })
      .pipe(
        map((response) => (response.limits ?? []).map(SubscriptionLimitMapper.fromResponse)),
        catchError(() => {
          this._error.set(true);
          return of<ClientLimit[] | null>(null);
        }),
        finalize(() => this._loading.set(false)),
      )
      .subscribe((limits) => {
        if (limits) this._limits.set(limits);
      });
  }

  reload(): void {
    const slug = this._slug();
    if (slug) this.load(slug);
  }

  set(slug: string, dimension: LimitDimension, write: LimitWrite): Observable<ClientLimit> {
    return this.track(
      this.service.setClientLimit(
        slug,
        dimension,
        SubscriptionLimitMapper.toRequest(write),
        'body',
        {
          context: suppressErrorNotification(),
        },
      ),
    );
  }

  reset(slug: string, dimension: LimitDimension, reason: string | null): Observable<ClientLimit> {
    return this.track(
      this.service.resetClientLimit(
        slug,
        dimension,
        SubscriptionLimitMapper.toResetRequest(reason),
        'body',
        { context: suppressErrorNotification() },
      ),
    );
  }

  private track(
    request: Observable<Parameters<typeof SubscriptionLimitMapper.fromResponse>[0]>,
  ): Observable<ClientLimit> {
    this._saving.set(true);
    return request.pipe(
      map(SubscriptionLimitMapper.fromResponse),
      tap((updated) => {
        this._limits.update((list) =>
          list.map((l) => (l.dimension === updated.dimension ? updated : l)),
        );
        this._version.update((v) => v + 1);
      }),
      finalize(() => this._saving.set(false)),
    );
  }
}
