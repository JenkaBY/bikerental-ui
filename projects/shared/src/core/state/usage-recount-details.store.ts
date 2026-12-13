import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Observable, of, Subscription, timer } from 'rxjs';
import { catchError, map, switchMap, takeWhile } from 'rxjs/operators';
import { SubscriptionLimitsService } from '../api/generated';
import { ApiErrorParser } from '../errors/api-error.parser';
import { ErrorMessageResolver } from '../errors/error-message.resolver';
import { suppressErrorNotification } from '../errors/http-error-context';
import { UsageRecountMapper } from '../mappers/usage-recount.mapper';
import { isUsageRecountRunning, type UsageRecountDetails } from '../models/usage-recount.model';
import { AccountNameResolver } from './account-name.resolver';
import { USAGE_RECOUNT_POLL_INTERVAL_MS } from './usage-recounts.store';

type DetailsResult =
  | { kind: 'ok'; recount: UsageRecountDetails }
  | { kind: 'error'; message: string };

@Injectable()
export class UsageRecountDetailsStore {
  private readonly service = inject(SubscriptionLimitsService);
  private readonly names = inject(AccountNameResolver);
  private readonly resolver = inject(ErrorMessageResolver);

  private readonly _recount = signal<UsageRecountDetails | null>(null);
  private readonly _requestedByName = signal<string | null>(null);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private sub?: Subscription;

  readonly recount = computed(() => this._recount());
  readonly requestedByName = computed(() => this._requestedByName());
  readonly loading = computed(() => this._loading());
  readonly error = computed(() => this._error());
  readonly running = computed(() => {
    const recount = this._recount();
    return recount ? isUsageRecountRunning(recount.status) : false;
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.sub?.unsubscribe());
  }

  load(recountId: string): void {
    this.sub?.unsubscribe();
    if (this._recount()?.recountId !== recountId) {
      this._recount.set(null);
      this._requestedByName.set(null);
    }
    this._loading.set(true);
    this._error.set(null);
    this.sub = timer(0, USAGE_RECOUNT_POLL_INTERVAL_MS)
      .pipe(
        switchMap(() => this.fetch(recountId)),
        takeWhile(
          (result) => result.kind === 'ok' && isUsageRecountRunning(result.recount.status),
          true,
        ),
      )
      .subscribe((result) => {
        this._loading.set(false);
        if (result.kind === 'error') {
          this._error.set(result.message);
          return;
        }
        this._recount.set(result.recount);
        this.resolveName(result.recount.requestedBy);
      });
  }

  private fetch(recountId: string): Observable<DetailsResult> {
    return this.service
      .getUsageRecount(recountId, 'body', { context: suppressErrorNotification() })
      .pipe(
        map((r): DetailsResult => ({ kind: 'ok', recount: UsageRecountMapper.fromResponse(r) })),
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
