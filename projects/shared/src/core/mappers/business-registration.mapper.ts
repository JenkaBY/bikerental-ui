import type {
  ClientRegistrationResponse,
  ClientRequest,
  SlugAvailabilityResponse,
} from '@api-models';
import type {
  BusinessRegistration,
  BusinessRegistrationWrite,
  SlugCheck,
} from '../models/business-registration.model';

export class BusinessRegistrationMapper {
  static toRequest(w: BusinessRegistrationWrite): ClientRequest {
    return {
      slug: w.slug.trim() || null,
      displayName: w.displayName.trim(),
      legalName: w.legalName.trim(),
      registrationNumber: w.registrationNumber.trim() || undefined,
      contactEmail: w.contactEmail.trim(),
      contactPhone: w.contactPhone.trim(),
      businessGeoLocationId: w.businessGeoLocationId,
      currency: w.currency.trim().toUpperCase(),
      timeZone: w.timeZone,
      account: {
        displayName: w.account.displayName.trim(),
        username: w.account.username.trim(),
        password: w.account.password,
      },
    };
  }

  static fromSlugAvailability(r: SlugAvailabilityResponse): SlugCheck {
    return { slug: r.slug, verdict: r.verdict };
  }

  static fromResponse(r: ClientRegistrationResponse): BusinessRegistration {
    return {
      slug: r.slug,
      displayName: r.displayName,
      adminAddress: r.adminAddress,
      operatorAddress: r.operatorAddress,
    };
  }
}
