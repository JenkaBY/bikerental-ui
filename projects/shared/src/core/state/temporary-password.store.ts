import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { finalize, map } from 'rxjs/operators';
import type { TemporaryPasswordRequestedResponse } from '@api-models';
import { UsersService } from '../api/generated';
import { suppressErrorNotification } from '../errors/http-error-context';
import { TemporaryPasswordMapper } from '../mappers/temporary-password.mapper';
import type {
  TemporaryPasswordLink,
  TemporaryPasswordRequested,
} from '../models/temporary-password.model';

@Injectable()
export class TemporaryPasswordStore {
  private readonly users = inject(UsersService);
  private readonly _requesting = signal(false);

  readonly requesting = computed(() => this._requesting());

  check(token: string): Observable<TemporaryPasswordLink> {
    return this.users
      .checkTemporaryPasswordLink(TemporaryPasswordMapper.toRequest(token), 'body', {
        context: suppressErrorNotification(),
      })
      .pipe(map(TemporaryPasswordMapper.fromStateResponse));
  }

  request(token: string): Observable<TemporaryPasswordRequested> {
    this._requesting.set(true);
    return this.users
      .renewTemporaryPassword(TemporaryPasswordMapper.toRequest(token), 'body', {
        context: suppressErrorNotification(),
      })
      .pipe(
        map((response) =>
          TemporaryPasswordMapper.fromRequestedResponse(
            response as TemporaryPasswordRequestedResponse,
          ),
        ),
        finalize(() => this._requesting.set(false)),
      );
  }
}
