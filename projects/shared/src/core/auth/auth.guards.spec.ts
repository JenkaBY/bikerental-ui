import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { adminGuard } from './admin.guard';
import { AuthService } from './auth.service';
import { authGuard } from './auth.guard';
import { mustChangePasswordGuard } from './must-change-password.guard';
import { operatorGuard } from './operator.guard';
import { platformManagerGuard } from './platform-manager.guard';

interface AuthStub {
  isAuthenticated: ReturnType<typeof vi.fn>;
  isAdmin: ReturnType<typeof vi.fn>;
  isOperator: ReturnType<typeof vi.fn>;
  isPlatformManager: ReturnType<typeof vi.fn>;
  mustChangePassword: ReturnType<typeof vi.fn>;
  login: ReturnType<typeof vi.fn>;
}

function makeAuth(overrides: Partial<Record<keyof AuthStub, boolean>> = {}): AuthStub {
  return {
    isAuthenticated: vi.fn(() => overrides.isAuthenticated ?? false),
    isAdmin: vi.fn(() => overrides.isAdmin ?? false),
    isOperator: vi.fn(() => overrides.isOperator ?? false),
    isPlatformManager: vi.fn(() => overrides.isPlatformManager ?? false),
    mustChangePassword: vi.fn(() => overrides.mustChangePassword ?? false),
    login: vi.fn(),
  };
}

function run(guard: CanActivateFn, auth: AuthStub, url = '/customers') {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
  });
  return TestBed.runInInjectionContext(() =>
    guard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot),
  );
}

function asPath(result: unknown): string {
  return TestBed.inject(Router).serializeUrl(result as UrlTree);
}

describe('authGuard', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('lets an authenticated user through without redirecting', () => {
    const auth = makeAuth({ isAuthenticated: true });

    expect(run(authGuard, auth)).toBe(true);
    expect(auth.login).not.toHaveBeenCalled();
  });

  it('blocks an anonymous user and starts the login with the requested url', () => {
    const auth = makeAuth({ isAuthenticated: false });

    expect(run(authGuard, auth, '/customers/42')).toBe(false);
    expect(auth.login).toHaveBeenCalledWith('/customers/42');
  });
});

describe('role guards', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it.each([
    ['adminGuard', adminGuard, { isAdmin: true }],
    ['operatorGuard', operatorGuard, { isOperator: true }],
    ['platformManagerGuard', platformManagerGuard, { isPlatformManager: true }],
  ] as const)('%s allows a user holding the role', (_name, guard, role) => {
    expect(run(guard, makeAuth(role))).toBe(true);
  });

  it.each([
    ['adminGuard', adminGuard, { isOperator: true, isPlatformManager: true }],
    ['operatorGuard', operatorGuard, { isAdmin: true, isPlatformManager: true }],
    ['platformManagerGuard', platformManagerGuard, { isAdmin: true, isOperator: true }],
  ] as const)('%s redirects any other role to /forbidden', (_name, guard, roles) => {
    expect(asPath(run(guard, makeAuth(roles)))).toBe('/forbidden');
  });
});

describe('mustChangePasswordGuard', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('sends a user who must change the password to /change-password', () => {
    expect(asPath(run(mustChangePasswordGuard, makeAuth({ mustChangePassword: true })))).toBe(
      '/change-password',
    );
  });

  it('lets everyone else through', () => {
    expect(run(mustChangePasswordGuard, makeAuth({ mustChangePassword: false }))).toBe(true);
  });
});
