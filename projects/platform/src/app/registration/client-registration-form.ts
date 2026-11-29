import { FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import {
  applyServerErrors,
  createGeoLocationGroup,
  ErrorCode,
  passwordPolicyValidator,
  resolveErrorMessage,
  SERVER_ERROR_KEY,
} from '@bikerental/shared';
import type { ApiError, BusinessRegistrationWrite, GeoLocationFormGroup } from '@bikerental/shared';
import {
  CLIENT_CURRENCY_PATTERN,
  CLIENT_PHONE_PATTERN,
  noConsecutiveSpacesValidator,
} from '../clients/client-form';

function text(validators: ValidatorFn[] = []): FormControl<string> {
  return new FormControl('', { nonNullable: true, validators });
}

export type RegistrationGeoGroup = FormGroup<{
  location: GeoLocationFormGroup;
  timeZone: FormControl<string | null>;
  currency: FormControl<string>;
}>;

export type ClientRegistrationFormGroup = FormGroup<{
  displayName: FormControl<string>;
  legalName: FormControl<string>;
  registrationNumber: FormControl<string>;
  slug: FormControl<string>;
  contactEmail: FormControl<string>;
  contactPhone: FormControl<string>;
  geo: RegistrationGeoGroup;
  account: FormGroup<{
    displayName: FormControl<string>;
    username: FormControl<string>;
    password: FormControl<string>;
  }>;
}>;

export function createClientRegistrationForm(): ClientRegistrationFormGroup {
  return new FormGroup({
    displayName: text([
      Validators.required,
      Validators.maxLength(200),
      noConsecutiveSpacesValidator,
    ]),
    legalName: text([Validators.required, Validators.maxLength(300)]),
    registrationNumber: text([Validators.maxLength(50)]),
    slug: text([Validators.required]),
    contactEmail: text([Validators.required, Validators.email, Validators.maxLength(255)]),
    contactPhone: text([
      Validators.required,
      Validators.maxLength(20),
      Validators.pattern(CLIENT_PHONE_PATTERN),
    ]),
    geo: new FormGroup({
      location: createGeoLocationGroup(),
      timeZone: new FormControl<string | null>(null, { validators: [Validators.required] }),
      currency: text([Validators.required, Validators.pattern(CLIENT_CURRENCY_PATTERN)]),
    }),
    account: new FormGroup({
      displayName: text([Validators.required]),
      username: text([Validators.required]),
      password: text([Validators.required, passwordPolicyValidator]),
    }),
  });
}

export function toRegistrationWrite(
  form: ClientRegistrationFormGroup,
  businessGeoLocationId: number,
): BusinessRegistrationWrite {
  const v = form.getRawValue();
  return {
    slug: v.slug,
    displayName: v.displayName,
    legalName: v.legalName,
    registrationNumber: v.registrationNumber,
    contactEmail: v.contactEmail,
    contactPhone: v.contactPhone,
    businessGeoLocationId,
    currency: v.geo.currency,
    timeZone: v.geo.timeZone ?? '',
    account: v.account,
  };
}

const CODE_FIELDS: Record<string, string> = {
  [ErrorCode.CLIENT_SLUG_DUPLICATE]: 'slug',
  [ErrorCode.CLIENT_SLUG_RESERVED]: 'slug',
  [ErrorCode.CLIENT_SLUG_MALFORMED]: 'slug',
  [ErrorCode.USERNAME_DUPLICATE]: 'account.username',
  [ErrorCode.CLIENT_CURRENCY_NOT_LEGAL_TENDER]: 'geo.currency',
  [ErrorCode.CLIENT_LOCATION_UNKNOWN]: 'geo.location.city',
  [ErrorCode.CLIENT_BUSINESS_LOCATION_OUTSIDE_COUNTRY]: 'geo.location.country',
};

const FIELD_ALIASES: Record<string, string> = {
  businessGeoLocationId: 'geo.location.city',
  currency: 'geo.currency',
  timeZone: 'geo.timeZone',
};

export function applyRegistrationErrors(
  form: ClientRegistrationFormGroup,
  apiError: ApiError,
): string[] {
  const path = CODE_FIELDS[apiError.code];
  const control = path ? form.get(path) : null;
  if (control) {
    control.setErrors({
      ...(control.errors ?? {}),
      [SERVER_ERROR_KEY]: resolveErrorMessage(apiError),
    });
    control.markAsTouched();
    return [];
  }
  const fieldErrors = apiError.fieldErrors.map((f) => ({
    ...f,
    field: (f.field && FIELD_ALIASES[f.field]) || f.field,
  }));
  const unmatched = applyServerErrors(form, { ...apiError, fieldErrors });
  if (unmatched.length) return unmatched;
  return apiError.fieldErrors.length ? [] : [resolveErrorMessage(apiError)];
}
