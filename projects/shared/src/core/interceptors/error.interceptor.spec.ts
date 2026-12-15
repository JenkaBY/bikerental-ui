import {
  HttpClient,
  HttpContext,
  provideHttpClient,
  withInterceptors,
  withXhr,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { environment } from '../../environments/environment';
import { AuthService } from '../auth/auth.service';
import { SessionEndReasonStore } from '../auth/session-end-reason.store';
import {
  ErrorCode,
  ErrorMessageResolver,
  NotificationService,
  suppressErrorNotification,
} from '../errors';
import { OperatingScopeStore } from '../state/operating-scope.store';
import { errorInterceptor } from './error.interceptor';
import { ErrorService } from './error.service';

function problem(status: number, errorCode: string) {
  return { status, title: 'Failure', detail: 'Failure detail', errorCode };
}

describe('errorInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let notifications: { error: ReturnType<typeof vi.fn>; warn: ReturnType<typeof vi.fn> };
  let scope: { markNotEstablished: ReturnType<typeof vi.fn> };
  let endReason: { record: ReturnType<typeof vi.fn> };
  let auth: { endSession: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    notifications = { error: vi.fn(), warn: vi.fn() };
    scope = { markNotEstablished: vi.fn(() => true) };
    endReason = { record: vi.fn() };
    auth = { endSession: vi.fn() };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withXhr(), withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        { provide: NotificationService, useValue: notifications },
        { provide: ErrorMessageResolver, useValue: { resolve: vi.fn(() => 'resolved copy') } },
        { provide: OperatingScopeStore, useValue: scope },
        { provide: SessionEndReasonStore, useValue: endReason },
        { provide: AuthService, useValue: auth },
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  function fail(url: string, status: number, body: object, context?: HttpContext): void {
    const options = context ? { context } : {};
    http.get(url, options).subscribe({ error: () => undefined });
    backend.expectOne(url).flush(body, { status, statusText: 'Error' });
  }

  it('toasts the resolved message for an API failure and records the error', () => {
    fail(`${environment.apiUrl}/api/tariffs`, 422, problem(422, 'tariff.invalid'));

    expect(notifications.error).toHaveBeenCalledWith('resolved copy');
    expect(TestBed.inject(ErrorService).lastError()?.code).toBe('tariff.invalid');
  });

  it('stays silent when the request opts out of notifications', () => {
    fail('/api/tariffs', 422, problem(422, 'tariff.invalid'), suppressErrorNotification());

    expect(notifications.error).not.toHaveBeenCalled();
    expect(TestBed.inject(ErrorService).lastError()?.code).toBe('tariff.invalid');
  });

  it('leaves 401 to the auth interceptor without a toast', () => {
    fail('/api/tariffs', 401, problem(401, 'auth.unauthorized'));

    expect(notifications.error).not.toHaveBeenCalled();
  });

  it('ignores failures of non-API requests', () => {
    fail('https://cdn.example.org/data.json', 500, problem(500, 'boom'));

    expect(notifications.error).not.toHaveBeenCalled();
    expect(TestBed.inject(ErrorService).lastError()).toBeNull();
  });

  it('ends the session when the business is suspended', () => {
    fail('/api/rentals', 403, problem(403, ErrorCode.TENANTS_CLIENT_SUSPENDED));

    expect(endReason.record).toHaveBeenCalledWith(ErrorCode.TENANTS_CLIENT_SUSPENDED);
    expect(auth.endSession).toHaveBeenCalledTimes(1);
    expect(notifications.error).not.toHaveBeenCalled();
  });

  it('warns once when no operating scope is established', () => {
    fail('/api/rentals', 409, problem(409, ErrorCode.SCOPE_NOT_ESTABLISHED));
    scope.markNotEstablished.mockReturnValue(false);
    fail('/api/rentals', 409, problem(409, ErrorCode.SCOPE_NOT_ESTABLISHED));

    expect(notifications.warn).toHaveBeenCalledTimes(1);
    expect(notifications.error).not.toHaveBeenCalled();
  });

  it('rethrows the original error to the caller', () => {
    const failure = vi.fn();
    http.get('/api/rentals').subscribe({ error: failure });
    backend.expectOne('/api/rentals').flush(problem(500, 'boom'), { status: 500, statusText: 'x' });

    expect(failure.mock.calls[0][0].status).toBe(500);
  });
});
