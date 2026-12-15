import {
  HttpClient,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors,
  withXhr,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { OidcSecurityService } from 'angular-auth-oidc-client';
import { of, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { environment } from '../../environments/environment';
import { apiAuthInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

describe('apiAuthInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let auth: {
    accessToken: ReturnType<typeof vi.fn>;
    refresh: ReturnType<typeof vi.fn>;
    login: ReturnType<typeof vi.fn>;
  };
  let oidc: { getAccessToken: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    auth = {
      accessToken: vi.fn(() => of('current-token')),
      refresh: vi.fn(() => of({})),
      login: vi.fn(),
    };
    oidc = { getAccessToken: vi.fn(() => of('refreshed-token')) };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withXhr(), withInterceptors([apiAuthInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: auth },
        { provide: OidcSecurityService, useValue: oidc },
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backend.verify());

  it('attaches the bearer token to absolute API urls', () => {
    http.get(`${environment.apiUrl}/api/rentals`).subscribe();

    const request = backend.expectOne(`${environment.apiUrl}/api/rentals`);
    expect(request.request.headers.get('Authorization')).toBe('Bearer current-token');
    request.flush({});
  });

  it('attaches the bearer token to relative API urls', () => {
    http.get('/api/customers').subscribe();

    const request = backend.expectOne('/api/customers');
    expect(request.request.headers.get('Authorization')).toBe('Bearer current-token');
    request.flush({});
  });

  it.each([
    ['public API paths', `${environment.apiUrl}/api/public/geo/countries`],
    ['non-API urls', 'https://cdn.example.org/api-docs.json'],
    ['static assets', '/assets/i18n/en.json'],
  ])('leaves %s untouched', (_label, url) => {
    http.get(url).subscribe();

    const request = backend.expectOne(url);
    expect(request.request.headers.has('Authorization')).toBe(false);
    expect(auth.accessToken).not.toHaveBeenCalled();
    request.flush({});
  });

  it('refreshes the session and retries once with the new token on a 401', () => {
    const result = vi.fn();
    http.get('/api/rentals').subscribe(result);

    backend.expectOne('/api/rentals').flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(auth.refresh).toHaveBeenCalledTimes(1);
    const retry = backend.expectOne('/api/rentals');
    expect(retry.request.headers.get('Authorization')).toBe('Bearer refreshed-token');
    retry.flush({ ok: true });
    expect(result).toHaveBeenCalledWith({ ok: true });
    expect(auth.login).not.toHaveBeenCalled();
  });

  it('starts a login when the retried request is still unauthorized', () => {
    const failure = vi.fn();
    http.get('/api/rentals').subscribe({ error: failure });

    backend.expectOne('/api/rentals').flush({}, { status: 401, statusText: 'Unauthorized' });
    backend.expectOne('/api/rentals').flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(auth.login).toHaveBeenCalled();
    expect(failure.mock.calls[0][0]).toBeInstanceOf(HttpErrorResponse);
  });

  it('starts a login when the refresh itself fails', () => {
    auth.refresh.mockReturnValue(throwError(() => new Error('refresh denied')));
    const failure = vi.fn();
    http.get('/api/rentals').subscribe({ error: failure });

    backend.expectOne('/api/rentals').flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(auth.login).toHaveBeenCalledTimes(1);
    expect(failure).toHaveBeenCalledTimes(1);
  });

  it('starts a login when no token is available after the refresh', () => {
    oidc.getAccessToken.mockReturnValue(of(''));
    const failure = vi.fn();
    http.get('/api/rentals').subscribe({ error: failure });

    backend.expectOne('/api/rentals').flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(auth.login).toHaveBeenCalled();
    expect(failure).toHaveBeenCalledTimes(1);
  });

  it.each([400, 403, 404, 500])('does not refresh on a %i response', (status) => {
    const failure = vi.fn();
    http.get('/api/rentals').subscribe({ error: failure });

    backend.expectOne('/api/rentals').flush({}, { status, statusText: 'Error' });

    expect(auth.refresh).not.toHaveBeenCalled();
    expect(failure).toHaveBeenCalledTimes(1);
  });
});
