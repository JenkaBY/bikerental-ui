import { inject, Injectable } from '@angular/core';
import { catchError, defer, map, Observable, of, retry, throwError } from 'rxjs';
import { ClientsService } from '../api/generated';
import { ApiErrorParser, ErrorCode, suppressErrorNotification } from '../errors';
import { AuthService } from './auth.service';

const ACTIVATION_RETRIES = 10;
const ACTIVATION_RETRY_DELAY_MS = 1_000;

@Injectable({ providedIn: 'root' })
export class BusinessActivationService {
  private readonly clients = inject(ClientsService);
  private readonly auth = inject(AuthService);

  isPending(): Observable<boolean> {
    return this.probe().pipe(
      map(() => false),
      catchError(() => of(true)),
    );
  }

  waitUntilActive(): Observable<void> {
    return this.probe().pipe(
      retry({ count: ACTIVATION_RETRIES, delay: ACTIVATION_RETRY_DELAY_MS }),
    );
  }

  private probe(): Observable<void> {
    if (this.auth.isPlatformManager()) return of(undefined);
    return defer(() =>
      this.clients.getOwnClient('body', { context: suppressErrorNotification() }),
    ).pipe(
      map(() => undefined),
      catchError((err: unknown) =>
        ApiErrorParser.parse(err).code === ErrorCode.TENANTS_CLIENT_FIRST_PASSWORD_REQUIRED
          ? throwError(() => err)
          : of(undefined),
      ),
    );
  }
}
