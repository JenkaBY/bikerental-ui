import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, finalize, tap } from 'rxjs/operators';
import { BusinessRegistrationApi } from '../api/business-registration';
import type {
  BusinessRegistration,
  BusinessRegistrationWrite,
  SlugCheck,
} from '../models/business-registration.model';

@Injectable()
export class BusinessRegistrationStore {
  private readonly api = inject(BusinessRegistrationApi);
  private readonly _saving = signal(false);
  private readonly _checking = signal(false);
  private readonly _slugCheck = signal<SlugCheck | null>(null);
  private readonly _result = signal<BusinessRegistration | null>(null);

  readonly saving = computed(() => this._saving());
  readonly checking = computed(() => this._checking());
  readonly slugCheck = computed(() => this._slugCheck());
  readonly result = computed(() => this._result());

  suggestSlug(name: string): Observable<string | null> {
    return this.api.suggestSlug(name).pipe(catchError(() => of(null)));
  }

  checkSlug(slug: string): Observable<SlugCheck | null> {
    this._checking.set(true);
    return this.api.checkSlug(slug).pipe(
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
    return this.api.register(write).pipe(
      tap((r) => this._result.set(r)),
      finalize(() => this._saving.set(false)),
    );
  }
}
