export type SlugVerdict = 'AVAILABLE' | 'UNAVAILABLE' | 'MALFORMED';

export interface SlugCheck {
  readonly slug: string;
  readonly verdict: SlugVerdict;
}

export interface BusinessAccountWrite {
  displayName: string;
  username: string;
  email: string;
  phone: string;
  password: string;
}

export interface BusinessRegistrationWrite {
  slug: string;
  displayName: string;
  legalName: string;
  registrationNumber: string;
  businessGeoLocationId: number;
  currency: string;
  timeZone: string;
  account: BusinessAccountWrite;
}

export interface BusinessRegistration {
  readonly slug: string;
  readonly displayName: string;
  readonly adminAddress: string;
  readonly operatorAddress: string;
}
