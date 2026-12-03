import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, finalize, map, tap } from 'rxjs/operators';
import { ClientsService } from '../api/generated';
import { suppressErrorNotification } from '../errors/http-error-context';
import { BusinessRegistrationMapper } from '../mappers/business-registration.mapper';
import type {
  BusinessRegistration,
  BusinessRegistrationWrite,
  SlugCheck,
} from '../models/business-registration.model';

@Injectable()
export class BusinessRegistrationStore {
  private readonly clients = inject(ClientsService);
  private readonly _saving = signal(false);
  private readonly _checking = signal(false);
  private readonly _slugCheck = signal<SlugCheck | null>(null);
  private readonly _result = signal<BusinessRegistration | null>(null);

  readonly saving = computed(() => this._saving());
  readonly checking = computed(() => this._checking());
  readonly slugCheck = computed(() => this._slugCheck());
  readonly result = computed(() => this._result());

  suggestSlug(name: string): Observable<string | null> {
    return this.clients
      .suggestBusinessSlug(name, 'body', { context: suppressErrorNotification() })
      .pipe(
        map((r) => r.slugs[0] ?? null),
        catchError(() => of(null)),
      );
  }

  checkSlug(slug: string): Observable<SlugCheck | null> {
    this._checking.set(true);
    return this.clients
      .checkBusinessSlug(slug, 'body', { context: suppressErrorNotification() })
      .pipe(
        map((r) => BusinessRegistrationMapper.fromSlugAvailability(r)),
        catchError(() => of(null)),
        tap((check) => this._slugCheck.set(check)),
        finalize(() => this._checking.set(false)),
      );
  }

  clearSlugCheck(): void {
    this._slugCheck.set(null);
  }

  register(write: BusinessRegistrationWrite): Observable<BusinessRegistration> {
    this._saving.set(true);
    return this.clients
      .registerBusiness(BusinessRegistrationMapper.toRequest(write), 'body', {
        context: suppressErrorNotification(),
      })
      .pipe(
        map((r) => BusinessRegistrationMapper.fromResponse(r)),
        tap((r) => this._result.set(r)),
        finalize(() => this._saving.set(false)),
      );
  }
}
