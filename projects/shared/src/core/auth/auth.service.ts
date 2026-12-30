import { DOCUMENT } from '@angular/common';
import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { LoginResponse, OidcSecurityService } from 'angular-auth-oidc-client';
import {
  catchError,
  filter,
  finalize,
  from,
  fromEvent,
  NEVER,
  map,
  Observable,
  of,
  shareReplay,
  switchMap,
  take,
  tap,
  throwError,
} from 'rxjs';
import { UsersService } from '../api/generated';
import { ErrorCode } from '../errors/error-code';
import { UserProfileMapper, UserSettingsMapper } from '../mappers';
import { UserStore } from '../state/user.store';
import { appScopedKey } from './app-scoped-key';
import { readAccessTokenClaims } from './auth.token-claims';
import { devLoginRedirect } from './dev-login';
import { SessionEndReasonStore } from './session-end-reason.store';

const RETURN_URL_STORAGE_KEY = 'auth_return_url';
const ACCESS_TOKEN_STALE_MS = 60_000;
const SIGNED_OUT_ROUTE = '/signed-out';
const CHANGE_PASSWORD_ROUTE = '/change-password';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly oidc = inject(OidcSecurityService);
  private readonly users = inject(UsersService);
  private readonly userStore = inject(UserStore);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly endReason = inject(SessionEndReasonStore);
  private readonly returnUrlKey = appScopedKey(this.document, RETURN_URL_STORAGE_KEY);

  private readonly _roles = signal<string[]>([]);
  private readonly _uid = signal<string | null>(null);
  private readonly _mustChangePassword = signal(false);

  readonly isAuthenticated = computed(() => this.oidc.authenticated().isAuthenticated);
  readonly roles = this._roles.asReadonly();
  readonly uid = this._uid.asReadonly();
  readonly mustChangePassword = this._mustChangePassword.asReadonly();
  readonly isAdmin = computed(() => this._roles().includes('ADMIN'));
  readonly isOperator = computed(() => this._roles().includes('OPERATOR'));
  readonly isPlatformManager = computed(() => this._roles().includes('PLATFORM_MANAGER'));
  readonly currentUserId = computed(() => this._uid() ?? '');

  private refreshInFlight$: Observable<LoginResponse> | null = null;
  private loginRedirectInFlight = false;
  private refreshOnHold = false;

  constructor() {
    const view = this.document.defaultView;

    if (!view) {
      return;
    }

    fromEvent(this.document, 'visibilitychange')
      .pipe(
        filter(() => this.document.visibilityState === 'visible'),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.renewIfStale());

    fromEvent(view, 'online')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.renewIfStale());
  }

  checkAuth(): Observable<LoginResponse> {
    const callback = this.isAuthorizationCallback();
    return from(devLoginRedirect()).pipe(
      switchMap((redirecting) => (redirecting ? NEVER : this.oidc.checkAuth())),
      switchMap((result) => (result.isAuthenticated ? of(result) : this.recoverSession(result))),
      switchMap((result) => {
        if (!result.isAuthenticated) {
          if (callback) {
            this.endReason.record(ErrorCode.AUTH_SIGN_IN_REFUSED);
          }
          this.resetClaims();
          return of(result);
        }
        this.endReason.clear();
        this.hydrate();
        this.restoreReturnUrl();
        return this.syncClaims(result);
      }),
    );
  }

  login(returnUrl?: string): void {
    if (this.loginRedirectInFlight) {
      return;
    }
    if (this.endReason.hasReason()) {
      this.showSignedOut();
      return;
    }
    this.loginRedirectInFlight = true;
    this.saveReturnUrl(returnUrl ?? this.router.url);
    this.oidc.authorize();
  }

  signInAgain(): void {
    this.endReason.clear();
    this.login('/');
  }

  endSession(): void {
    if (this.loginRedirectInFlight) {
      return;
    }
    if (this.endReason.hasReason()) {
      this.signOutLocally();
      this.showSignedOut();
      return;
    }
    this.redirectToLogin();
  }

  logout(): void {
    this.oidc.logoff().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
    this.userStore.clearUser();
  }

  refresh(): Observable<LoginResponse> {
    if (!this.refreshInFlight$) {
      this.refreshInFlight$ = this.oidc.forceRefreshSession().pipe(
        switchMap((result) => (result.isAuthenticated ? this.syncClaims(result) : of(result))),
        catchError((error: unknown) => {
          this.signOutLocally();
          return throwError(() => error);
        }),
        finalize(() => {
          this.refreshInFlight$ = null;
        }),
        shareReplay(1),
      );
    }
    return this.refreshInFlight$;
  }

  withoutTokenRefresh<T>(request$: Observable<T>): Observable<T> {
    return this.accessToken().pipe(
      switchMap(() => {
        this.refreshOnHold = true;
        return request$;
      }),
      finalize(() => {
        this.refreshOnHold = false;
      }),
    );
  }

  requirePasswordChange(): void {
    if (!this.router.url.startsWith(CHANGE_PASSWORD_ROUTE)) {
      void this.router.navigateByUrl(CHANGE_PASSWORD_ROUTE, { replaceUrl: true });
    }
  }

  accessToken(): Observable<string> {
    return this.oidc.getRefreshToken().pipe(
      take(1),
      switchMap((refreshToken) =>
        refreshToken && !this.refreshOnHold ? this.isAccessTokenStale() : of(false),
      ),
      switchMap((stale) => (stale ? this.refresh().pipe(catchError(() => of(null))) : of(null))),
      switchMap(() => this.oidc.getAccessToken().pipe(take(1))),
    );
  }

  hydrate(): void {
    this.users
      .me()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.userStore.setUser(UserProfileMapper.fromResponse(response));
          this.userStore.applySettings(UserSettingsMapper.fromUserResponse(response));
        },
      });
  }

  private isAuthorizationCallback(): boolean {
    const params = new URLSearchParams(this.document.location.search);
    return params.has('code') && params.has('state');
  }

  private recoverSession(fallback: LoginResponse): Observable<LoginResponse> {
    return this.oidc.getRefreshToken().pipe(
      take(1),
      switchMap((refreshToken) =>
        refreshToken ? this.refresh().pipe(catchError(() => of(fallback))) : of(fallback),
      ),
    );
  }

  private renewIfStale(): void {
    this.oidc
      .getRefreshToken()
      .pipe(
        take(1),
        filter((refreshToken) => !!refreshToken && !this.refreshOnHold),
        switchMap(() => this.isAccessTokenStale()),
        filter((stale) => stale && !this.refreshOnHold),
        switchMap(() => this.refresh()),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (result) => {
          if (!result.isAuthenticated) {
            this.redirectToLogin();
          }
        },
        error: () => this.redirectToLogin(),
      });
  }

  private isAccessTokenStale(): Observable<boolean> {
    return this.oidc.getPayloadFromAccessToken().pipe(
      take(1),
      map((payload: unknown) => {
        const expiresAt = (payload as { exp?: number } | null)?.exp;
        return expiresAt === undefined || expiresAt * 1000 - Date.now() < ACCESS_TOKEN_STALE_MS;
      }),
      catchError(() => of(true)),
    );
  }

  private showSignedOut(): void {
    if (this.router.url.startsWith(SIGNED_OUT_ROUTE)) {
      return;
    }
    this.router.navigateByUrl(SIGNED_OUT_ROUTE, { replaceUrl: true });
  }

  private redirectToLogin(): void {
    if (this.loginRedirectInFlight) {
      return;
    }
    const returnUrl = this.router.url;
    this.signOutLocally();
    this.login(returnUrl);
  }

  private signOutLocally(): void {
    this.oidc.logoffLocal();
    this.resetClaims();
    this.userStore.clearUser();
  }

  private syncClaims(result: LoginResponse): Observable<LoginResponse> {
    return this.oidc.getPayloadFromAccessToken().pipe(
      take(1),
      tap((payload) => this.applyClaims(payload)),
      map(() => result),
      catchError(() => {
        this.resetClaims();
        return of(result);
      }),
    );
  }

  private applyClaims(payload: unknown): void {
    const claims = readAccessTokenClaims(payload);
    this._roles.set(claims.roles);
    this._uid.set(claims.uid);
    this._mustChangePassword.set(claims.mustChangePassword);
  }

  private resetClaims(): void {
    this._roles.set([]);
    this._uid.set(null);
    this._mustChangePassword.set(false);
  }

  private saveReturnUrl(url: string): void {
    if (
      !url ||
      url === '/' ||
      url.startsWith('/forbidden') ||
      url.startsWith(CHANGE_PASSWORD_ROUTE)
    ) {
      return;
    }
    try {
      sessionStorage.setItem(this.returnUrlKey, url);
    } catch {
      // Ignore storage failures (e.g. private browsing) — worst case the user lands on the default route.
    }
  }

  private restoreReturnUrl(): void {
    let returnUrl: string | null;
    try {
      returnUrl = sessionStorage.getItem(this.returnUrlKey);
      sessionStorage.removeItem(this.returnUrlKey);
    } catch {
      return;
    }
    if (returnUrl && returnUrl !== this.router.url) {
      void this.router.navigateByUrl(returnUrl);
    }
  }
}
