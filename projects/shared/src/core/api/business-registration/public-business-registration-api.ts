import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { suppressErrorNotification } from '../../errors/http-error-context';
import { BusinessRegistrationMapper } from '../../mappers/business-registration.mapper';
import type {
  BusinessRegistration,
  BusinessRegistrationWrite,
  SlugCheck,
} from '../../models/business-registration.model';
import { ClientsService } from '../generated';
import { BusinessRegistrationApi } from './business-registration-api';

@Injectable()
export class PublicBusinessRegistrationApi extends BusinessRegistrationApi {
  private readonly clients = inject(ClientsService);

  override suggestSlug(name: string): Observable<string | null> {
    return this.clients
      .suggestBusinessSlug(name, 'body', { context: suppressErrorNotification() })
      .pipe(map((r) => r.slugs[0] ?? null));
  }

  override checkSlug(slug: string): Observable<SlugCheck> {
    return this.clients
      .checkBusinessSlug(slug, 'body', { context: suppressErrorNotification() })
      .pipe(map((r) => BusinessRegistrationMapper.fromSlugAvailability(r)));
  }

  override register(write: BusinessRegistrationWrite): Observable<BusinessRegistration> {
    return this.clients
      .registerBusiness(BusinessRegistrationMapper.toRequest(write), 'body', {
        context: suppressErrorNotification(),
      })
      .pipe(map((r) => BusinessRegistrationMapper.fromResponse(r)));
  }
}
