import {
  AbstractControl,
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { createGeoLocationGroup } from '../components/geo/geo-location.form';
import type { GeoLocationFormGroup } from '../components/geo/geo-location.form';
import { ErrorCode } from '../../core/errors/error-code';
import { resolveErrorMessage } from '../../core/errors/error-message.resolver';
import { applyServerErrors, SERVER_ERROR_KEY } from '../../core/errors/server-errors.util';
import type { ApiError } from '../../core/errors/api-error.model';
import type { Client } from '../../core/models/client.model';

export const CLIENT_CURRENCY_PATTERN = /^[A-Za-z]{3}$/;
export const CLIENT_PHONE_PATTERN = /^\+?[0-9\-\s()]+$/;

export type ClientFormGroup = FormGroup<{
  currency: FormControl<string>;
  displayName: FormControl<string>;
  legalName: FormControl<string>;
  registrationNumber: FormControl<string>;
  location: GeoLocationFormGroup;
  timeZone: FormControl<string | null>;
  account: FormGroup<{
    displayName: FormControl<string>;
    username: FormControl<string>;
    email: FormControl<string>;
    phone: FormControl<string>;
  }>;
}>;

export function noConsecutiveSpacesValidator(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && control.value.includes('  ')
    ? { consecutiveSpaces: true }
    : null;
}

function text(validators: ValidatorFn[] = []): FormControl<string> {
  return new FormControl('', { nonNullable: true, validators });
}

export function createClientForm(registering: boolean): ClientFormGroup {
  const form: ClientFormGroup = new FormGroup({
    currency: text([Validators.required, Validators.pattern(CLIENT_CURRENCY_PATTERN)]),
    displayName: text([
      Validators.required,
      Validators.maxLength(200),
      noConsecutiveSpacesValidator,
    ]),
    legalName: text([Validators.required, Validators.maxLength(300)]),
    registrationNumber: text([Validators.maxLength(50)]),
    location: createGeoLocationGroup(),
    timeZone: new FormControl<string | null>(
      { value: null, disabled: !registering },
      { validators: [Validators.required] },
    ),
    account: new FormGroup({
      displayName: text([Validators.required, Validators.maxLength(200)]),
      username: text([Validators.required, Validators.maxLength(100)]),
      email: text([Validators.required, Validators.email, Validators.maxLength(255)]),
      phone: text([
        Validators.required,
        Validators.maxLength(20),
        Validators.pattern(CLIENT_PHONE_PATTERN),
      ]),
    }),
  });
  if (!registering) form.controls.account.disable();
  return form;
}

const CODE_FIELDS: Record<string, string> = {
  [ErrorCode.CLIENT_SLUG_DUPLICATE]: 'displayName',
  [ErrorCode.CLIENT_SLUG_RESERVED]: 'displayName',
  [ErrorCode.CLIENT_CURRENCY_NOT_LEGAL_TENDER]: 'currency',
  [ErrorCode.CLIENT_LOCATION_UNKNOWN]: 'location.city',
  [ErrorCode.CLIENT_BUSINESS_LOCATION_OUTSIDE_COUNTRY]: 'location.country',
  [ErrorCode.EMAIL_DUPLICATE]: 'account.email',
  [ErrorCode.PHONE_DUPLICATE]: 'account.phone',
};

const FIELD_ALIASES: Record<string, string> = {
  slug: 'displayName',
  businessGeoLocationId: 'location.city',
};

export function isStaleClientVersion(apiError: ApiError): boolean {
  return apiError.code === ErrorCode.RESOURCE_OPTIMISTIC_LOCK;
}

export function applyClientErrors(form: ClientFormGroup, apiError: ApiError): string[] {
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

export function patchClientForm(form: ClientFormGroup, client: Client): void {
  form.patchValue({
    currency: client.currency,
    displayName: client.displayName,
    legalName: client.legalName,
    registrationNumber: client.registrationNumber ?? '',
  });
  form.controls.currency.disable();
}
