import { DOCUMENT } from '@angular/common';
import { computed, inject, Injectable, signal } from '@angular/core';
import { ErrorCode } from '../errors/error-code';
import { appScopedKey } from './app-scoped-key';

const STORAGE_KEY = 'auth_session_end_reason';

const BUSINESS_STOPPED_CODES: ReadonlySet<string> = new Set([
  ErrorCode.TENANTS_CLIENT_SUSPENDED,
  ErrorCode.TENANTS_CLIENT_CLOSED,
  ErrorCode.TENANTS_CLIENT_NOT_YET_ACTIVE,
]);

const SESSION_END_CODES: ReadonlySet<string> = new Set([
  ...BUSINESS_STOPPED_CODES,
  ErrorCode.AUTH_SIGN_IN_REFUSED,
]);

export function isBusinessStoppedCode(code: string | null | undefined): code is string {
  return !!code && BUSINESS_STOPPED_CODES.has(code);
}

@Injectable({ providedIn: 'root' })
export class SessionEndReasonStore {
  private readonly storageKey = appScopedKey(inject(DOCUMENT), STORAGE_KEY);
  private readonly _code = signal<string | null>(readStored(this.storageKey));

  readonly code = this._code.asReadonly();
  readonly hasReason = computed(() => this._code() !== null);

  record(code: string): void {
    if (!SESSION_END_CODES.has(code)) {
      return;
    }
    this._code.set(code);
    sessionStorage.setItem(this.storageKey, code);
  }

  clear(): void {
    this._code.set(null);
    sessionStorage.removeItem(this.storageKey);
  }
}

function readStored(key: string): string | null {
  const stored = sessionStorage.getItem(key);
  return stored && SESSION_END_CODES.has(stored) ? stored : null;
}
