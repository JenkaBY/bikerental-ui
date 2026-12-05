import { inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import type { PlatformManagerResponse, UserResponse } from '@api-models';
import { PlatformManagersService, UsersService } from '../api/generated';
import { suppressErrorNotification } from '../errors/http-error-context';

@Injectable({ providedIn: 'root' })
export class AccountNameResolver {
  private readonly usersService = inject(UsersService);
  private readonly managersService = inject(PlatformManagersService);

  resolve(ids: readonly string[]): Observable<Map<string, string>> {
    const unique = [...new Set(ids)];
    if (!unique.length) return of(new Map<string, string>());
    const options = { context: suppressErrorNotification() };
    return this.usersService.list(unique, 'body', options).pipe(
      catchError(() => of<UserResponse[]>([])),
      map((users) => toNameMap(users)),
      switchMap((names) => {
        if (unique.every((id) => names.has(id))) return of(names);
        return this.managersService.listPlatformManagers('body', options).pipe(
          catchError(() => of<PlatformManagerResponse[]>([])),
          map((managers) => new Map([...toNameMap(managers), ...names])),
        );
      }),
    );
  }
}

function toNameMap(
  accounts: readonly { id?: string; displayName?: string; username?: string }[],
): Map<string, string> {
  const names = new Map<string, string>();
  for (const a of accounts) {
    const name = a.displayName || a.username;
    if (a.id && name) names.set(a.id, name);
  }
  return names;
}
