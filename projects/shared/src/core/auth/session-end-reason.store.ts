import { computed, Injectable, signal } from '@angular/core';
import { ErrorCode } from '../errors/error-code';

const STORAGE_KEY = 'auth_session_end_reason';

const BUSINESS_STOPPED_CODES: ReadonlySet<string> = new Set([
  ErrorCode.TENANTS_CLIENT_SUSPENDED,
  ErrorCode.TENANTS_CLIENT_CLOSED,
  ErrorCode.TENANTS_CLIENT_NOT_YET_ACTIVE,
]);

export function isBusinessStoppedCode(code: string | null | undefined): code is string {
  return !!code && BUSINESS_STOPPED_CODES.has(code);
}

@Injectable({ providedIn: 'root' })
export class SessionEndReasonStore {
  private readonly _code = signal<string | null>(readStored());

  readonly code = this._code.asReadonly();
  readonly hasReason = computed(() => this._code() !== null);

  record(code: string): void {
    if (!isBusinessStoppedCode(code)) {
      return;
    }
    this._code.set(code);
    sessionStorage.setItem(STORAGE_KEY, code);
  }

  clear(): void {
    this._code.set(null);
    sessionStorage.removeItem(STORAGE_KEY);
  }
}

function readStored(): string | null {
  const stored = sessionStorage.getItem(STORAGE_KEY);
  return isBusinessStoppedCode(stored) ? stored : null;
}
