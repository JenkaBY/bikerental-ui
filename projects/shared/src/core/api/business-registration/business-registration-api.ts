import { Observable } from 'rxjs';
import type {
  BusinessRegistration,
  BusinessRegistrationWrite,
  SlugCheck,
} from '../../models/business-registration.model';

export abstract class BusinessRegistrationApi {
  abstract suggestSlug(name: string): Observable<string | null>;
  abstract checkSlug(slug: string): Observable<SlugCheck>;
  abstract register(write: BusinessRegistrationWrite): Observable<BusinessRegistration>;
}
