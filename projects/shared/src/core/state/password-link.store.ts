import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { finalize, map } from 'rxjs/operators';
import type { LinkActionRequest, SetPasswordActionRequest } from '@api-models';
import { UsersService } from '../api/generated';
import { suppressErrorNotification } from '../errors/http-error-context';

export interface SetPasswordWrite {
  newPassword: string;
  confirmPassword: string;
}

@Injectable()
export class PasswordLinkStore {
  private readonly users = inject(UsersService);
  private readonly _saving = signal(false);

  readonly saving = computed(() => this._saving());

  setPassword(token: string, write: SetPasswordWrite): Observable<void> {
    const request: LinkActionRequest & SetPasswordActionRequest = {
      action: 'SET_PASSWORD',
      ...write,
    };
    this._saving.set(true);
    return this.users
      .useLink(token, request, 'response', { context: suppressErrorNotification() })
      .pipe(
        map(() => undefined),
        finalize(() => this._saving.set(false)),
      );
  }
}
