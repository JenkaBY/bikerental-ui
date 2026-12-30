import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, of, throwError } from 'rxjs';
import { ApiErrorParser } from '../../errors/api-error.parser';
import { suppressErrorNotification } from '../../errors/http-error-context';
import { BusinessRegistrationMapper } from '../../mappers/business-registration.mapper';
import type {
  BusinessRegistration,
  BusinessRegistrationWrite,
  SlugCheck,
} from '../../models/business-registration.model';
import { tenantAppAddress } from '../../../shared/utils/deployed-path';
import { ClientsService } from '../generated';
import { BusinessRegistrationApi } from './business-registration-api';

@Injectable()
export class PlatformBusinessRegistrationApi extends BusinessRegistrationApi {
  private readonly clients = inject(ClientsService);
  private readonly document = inject(DOCUMENT);

  override suggestSlug(name: string): Observable<string | null> {
    return this.clients
      .suggestClientSlug(name, 'body', { context: suppressErrorNotification() })
      .pipe(map((r) => r.slug || null));
  }

  override checkSlug(slug: string): Observable<SlugCheck> {
    return this.clients
      .checkClientSlug(slug, 'body', { context: suppressErrorNotification() })
      .pipe(
        map((r) => BusinessRegistrationMapper.fromSlugCheck(r)),
        catchError((err: unknown) =>
          ApiErrorParser.parse(err).status === 400
            ? of<SlugCheck>({ slug, verdict: 'MALFORMED' })
            : throwError(() => err),
        ),
      );
  }

  override register(write: BusinessRegistrationWrite): Observable<BusinessRegistration> {
    return this.clients
      .registerClient(BusinessRegistrationMapper.toRequest(write), 'body', {
        context: suppressErrorNotification(),
      })
      .pipe(
        map((r) => {
          const slug = r.slug.toLowerCase();
          return BusinessRegistrationMapper.fromClientResponse(r, {
            adminAddress: tenantAppAddress('admin', slug, this.document.baseURI),
            operatorAddress: tenantAppAddress('operator', slug, this.document.baseURI),
          });
        }),
      );
  }
}
