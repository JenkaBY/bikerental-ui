import type {
  ClientRegistrationResponse,
  ClientRequest,
  ClientResponse,
  SlugAvailabilityResponse,
  SlugCheckResponse,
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
      businessGeoLocationId: w.businessGeoLocationId,
      currency: w.currency.trim().toUpperCase(),
      timeZone: w.timeZone,
      account: {
        displayName: w.account.displayName.trim(),
        username: w.account.username.trim(),
        email: w.account.email.trim(),
        phone: w.account.phone.trim(),
      },
    };
  }

  static fromSlugAvailability(r: SlugAvailabilityResponse): SlugCheck {
    return { slug: r.slug, verdict: r.verdict };
  }

  static fromSlugCheck(r: SlugCheckResponse): SlugCheck {
    const verdict = r.verdict === 'TAKEN' || r.verdict === 'RESERVED' ? 'UNAVAILABLE' : r.verdict;
    return { slug: r.slug, verdict };
  }

  static fromClientResponse(
    r: ClientResponse,
    addresses: Pick<BusinessRegistration, 'adminAddress' | 'operatorAddress'>,
  ): BusinessRegistration {
    return { slug: r.slug, displayName: r.displayName, ...addresses };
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
