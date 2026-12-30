import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { EMPTY, Subject, switchMap } from 'rxjs';
import { catchError, filter, tap } from 'rxjs/operators';
import {
  ApiErrorParser,
  ErrorCode,
  ErrorMessageResolver,
  Labels,
  LocalTimestampPipe,
  TemporaryPasswordStore,
} from '@bikerental/shared';
import type { TemporaryPasswordLinkState } from '@bikerental/shared';

type TemporaryPasswordView =
  | { readonly kind: 'loading' | 'missing' | 'unusable' | 'limit' }
  | { readonly kind: 'renewable'; readonly notice?: string }
  | { readonly kind: 'valid' | 'requested'; readonly until?: Date }
  | { readonly kind: 'failed'; readonly message: string };

const VIEW_BY_STATE: Record<TemporaryPasswordLinkState, 'valid' | 'renewable' | 'limit'> = {
  PASSWORD_VALID: 'valid',
  RENEWABLE: 'renewable',
  LIMIT_REACHED: 'limit',
};

@Component({
  selector: 'app-temporary-password',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [TemporaryPasswordStore],
  imports: [LocalTimestampPipe, MatButtonModule, MatCardModule, MatProgressBarModule],
  host: { class: 'flex min-h-screen items-center justify-center p-6 bg-slate-50' },
  templateUrl: './temporary-password.component.html',
})
export class TemporaryPasswordComponent implements OnInit {
  private readonly store = inject(TemporaryPasswordStore);
  private readonly resolver = inject(ErrorMessageResolver);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly checks = new Subject<string | undefined>();
  private token: string | null = null;

  protected readonly Labels = Labels;
  protected readonly requesting = this.store.requesting;
  protected readonly view = signal<TemporaryPasswordView>({ kind: 'missing' });

  ngOnInit(): void {
    this.checks
      .pipe(
        tap(() => this.view.set({ kind: 'loading' })),
        switchMap((notice) => this.loadState(notice)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();

    this.route.fragment
      .pipe(
        filter((fragment): fragment is string => !!fragment),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((token) => {
        this.token = token;
        void this.router.navigate([], { relativeTo: this.route, replaceUrl: true });
        this.checks.next(undefined);
      });
  }

  protected retry(): void {
    this.checks.next(undefined);
  }

  protected request(): void {
    if (!this.token || this.requesting()) return;
    this.store
      .request(this.token)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ expiresAt }) => {
          this.token = null;
          this.view.set({ kind: 'requested', until: expiresAt });
        },
        error: (err: unknown) => this.showRefusal(err),
      });
  }

  private loadState(notice?: string) {
    if (!this.token) {
      this.view.set({ kind: 'missing' });
      return EMPTY;
    }
    return this.store.check(this.token).pipe(
      tap(({ state, validUntil }) => {
        const kind = VIEW_BY_STATE[state];
        if (kind === 'valid') this.view.set({ kind, until: validUntil });
        else if (kind === 'renewable') this.view.set({ kind, notice });
        else this.view.set({ kind });
      }),
      catchError((err: unknown) => {
        this.showRefusal(err);
        return EMPTY;
      }),
    );
  }

  private showRefusal(err: unknown): void {
    const apiError = ApiErrorParser.parse(err);
    switch (apiError.code) {
      case ErrorCode.USERS_TEMPORARY_PASSWORD_STILL_VALID: {
        const until = apiError.params['validUntil'];
        this.view.set({
          kind: 'valid',
          until: typeof until === 'string' ? new Date(until) : undefined,
        });
        return;
      }
      case ErrorCode.USERS_TEMPORARY_PASSWORD_RENEWAL_LIMIT_REACHED:
        this.view.set({ kind: 'limit' });
        return;
      case ErrorCode.RESOURCE_OPTIMISTIC_LOCK:
        this.checks.next(Labels.TemporaryPasswordChangedMeanwhile);
        return;
    }
    if (apiError.status === 410 || apiError.status === 400) {
      this.token = null;
      this.view.set({ kind: 'unusable' });
      return;
    }
    this.view.set({ kind: 'failed', message: this.resolver.resolve(apiError) });
  }
}
