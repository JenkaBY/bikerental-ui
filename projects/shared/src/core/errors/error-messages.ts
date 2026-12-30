import { formatFileSize } from '../../shared/pipes/file-size.pipe';
import { ErrorCode } from './error-code';

export type MessageTemplate = string | ((params: Record<string, unknown>) => string);

// ─────────────────────────────────────────────────────────────────────────────
// Generic and status-level fallback messages (when no code-specific entry exists)
// ─────────────────────────────────────────────────────────────────────────────

export class ErrorMessages {
  static readonly generic = $localize`Something went wrong. Please try again.`;
  static readonly pointFilterNotFound = $localize`One of the selected rental points was not found. Change the point selection and try again.`;
  static readonly catalogFileFailed = $localize`The file couldn't be processed. Try again. If it keeps failing, contact support.`;
  static readonly catalogCellUnknown = $localize`This value isn't valid.`;
  static readonly network = $localize`No connection to the server. Check your network and try again.`;

  static withReference(message: string, traceId: string): string {
    return $localize`${message}:message: (Ref: ${traceId}:traceId:)`;
  }

  // Per-status fallback messages (used when code is unknown but status is known)
  static readonly status400 = $localize`The request could not be processed.`;
  static readonly status401 = $localize`You are not authorized. Please sign in again.`;
  static readonly status403 = $localize`You do not have permission to perform this action.`;
  static readonly status404 = $localize`The requested resource was not found.`;
  static readonly status409 = $localize`This action conflicts with the current state of the data.`;
  static readonly status422 = $localize`Some of the submitted data is invalid.`;
  static readonly status500 = $localize`A server error occurred. Please try again later.`;

  static readonly statusFallbacks: Record<number, string> = {
    400: ErrorMessages.status400,
    401: ErrorMessages.status401,
    403: ErrorMessages.status403,
    404: ErrorMessages.status404,
    409: ErrorMessages.status409,
    422: ErrorMessages.status422,
    500: ErrorMessages.status500,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Code-specific messages (response-level and field-level validation)
// Used by resolveErrorMessage() and resolveFieldErrorMessage() for dynamic lookups
// ─────────────────────────────────────────────────────────────────────────────

export const ErrorMessageCatalog: Record<string, MessageTemplate> = {
  // ── Response-level codes (matched against ApiError.code) ──────────────────

  // Validation (backend sends errors[] — messages appear in summary toasts when
  // applyServerErrors() leaves unmatched field errors, or when there is no form to bind to)
  [ErrorCode.VALIDATION_ERROR]: $localize`Some of the submitted data is invalid. Please review the highlighted fields.`,
  [ErrorCode.METHOD_ARGUMENTS_VALIDATION_FAILED]: $localize`Some of the submitted data is invalid. Please review the highlighted fields.`,
  [ErrorCode.HANDLER_METHOD_ERROR]: $localize`One or more request parameters are invalid.`,
  [ErrorCode.CONSTRAINT_VIOLATION]: $localize`Some of the submitted data is invalid.`,
  [ErrorCode.METHOD_ARGUMENT_TYPE_MISMATCH]: $localize`A request parameter has an invalid value.`,
  [ErrorCode.REQUEST_PARAMS_MISSING]: $localize`A required request parameter is missing.`,
  [ErrorCode.NOT_READABLE]: $localize`The request body is missing or malformed.`,
  [ErrorCode.RATE_LIMITED]: rateLimitedMessage,

  // Request protocol errors (typically a frontend bug, not a user error)
  [ErrorCode.REQUEST_METHOD_NOT_ALLOWED]: $localize`This action is not supported.`,
  [ErrorCode.REQUEST_MEDIA_TYPE_NOT_SUPPORTED]: $localize`Unsupported content type.`,
  [ErrorCode.API_VERSION_MISSING]: $localize`API version header is required.`,
  [ErrorCode.API_VERSION_INVALID]: $localize`The API version is no longer supported. Please refresh the page.`,

  // Resource lifecycle
  [ErrorCode.INTERNAL_SERVER_ERROR]: $localize`A server error occurred. Please try again later.`,
  [ErrorCode.RESOURCE_NOT_FOUND]: resourceNotFoundMessage,
  [ErrorCode.REFERENCE_NOT_FOUND]: referenceNotFoundMessage,
  [ErrorCode.RESOURCE_CONFLICT]: resourceConflictMessage,
  [ErrorCode.RESOURCE_OPTIMISTIC_LOCK]: $localize`This record was changed by someone else. Reload and try again.`,
  [ErrorCode.SHARED_EQUIPMENT_NOT_AVAILABLE]: sharedEquipmentNotAvailableMessage,
  [ErrorCode.SHARED_EQUIPMENT_NOT_FOUND]: sharedEquipmentNotFoundMessage,

  // Equipment
  [ErrorCode.EQUIPMENT_SERIAL_DUPLICATE]: $localize`An item with this serial number already exists.`,

  // Finance
  [ErrorCode.INSUFFICIENT_BALANCE]: insufficientBalanceMessage,
  [ErrorCode.OVER_BUDGET_SETTLEMENT]: $localize`The settlement amount exceeds the available balance.`,
  [ErrorCode.INSUFFICIENT_HOLD]: $localize`The reserved amount is insufficient for this operation.`,
  [ErrorCode.FINANCE_POINT_INACTIVE]: financePointInactiveMessage,
  [ErrorCode.FINANCE_POINT_PERMANENTLY_CLOSED]: financePointPermanentlyClosedMessage,
  [ErrorCode.FINANCE_POINT_INSUFFICIENT_CASH]: financePointInsufficientCashMessage,
  [ErrorCode.FINANCE_POINT_INSUFFICIENT_TERMINAL]: financePointInsufficientTerminalMessage,
  [ErrorCode.FINANCE_SHIFT_NOT_RUNNING]: $localize`This shift is already closed`,

  // Rental
  [ErrorCode.INSUFFICIENT_FUNDS]: insufficientFundsMessage,
  [ErrorCode.HOLD_REQUIRED]: $localize`A payment hold is required before this action can proceed.`,
  [ErrorCode.EQUIPMENT_NOT_AVAILABLE]: rentalEquipmentNotAvailableMessage,
  [ErrorCode.STATUS_INVALID]: rentalStatusInvalidMessage,
  [ErrorCode.WINDOW_ELAPSED]: $localize`This rental is overdue — return it before adding more equipment.`,
  [ErrorCode.ACTIVATION_NOT_READY]: $localize`The rental could not be prepared for signing — please review the details and try again.`,
  [ErrorCode.DEBT_WRITE_OFF_NOT_ALLOWED]: debtWriteOffNotAllowedMessage,

  // Return quote lifecycle (full-return quote → confirm flow)
  [ErrorCode.TARIFF_QUOTE_NOT_FOUND]: $localize`The price quote could not be found. Recalculating the current price…`,
  [ErrorCode.TARIFF_QUOTE_EXPIRED]: $localize`The price has expired and was recalculated. Review the new total and confirm again.`,
  [ErrorCode.TARIFF_QUOTE_ALREADY_CONSUMED]: $localize`This rental has already been completed.`,
  [ErrorCode.RENTAL_QUOTE_MISMATCH]: $localize`The rental changed since the price was calculated. Recalculating the current price…`,

  // Special pricing
  [ErrorCode.TARIFF_SPECIAL_TYPE_INVALID]: $localize`The configured special tariff is invalid. Contact an administrator.`,

  // Identity (authentication & accounts)
  [ErrorCode.AUTH_REQUIRED]: $localize`Your session has expired. Please sign in again.`,
  [ErrorCode.ACCESS_DENIED]: $localize`You do not have permission to perform this action.`,
  [ErrorCode.USERNAME_DUPLICATE]: $localize`This username is already taken.`,
  [ErrorCode.EMAIL_DUPLICATE]: $localize`This email address is already in use.`,
  [ErrorCode.PHONE_DUPLICATE]: $localize`This phone number is already in use.`,
  [ErrorCode.PASSWORD_POLICY_VIOLATION]: $localize`The password does not meet the required policy (8–20 characters, at least one letter and one digit).`,
  [ErrorCode.PASSWORD_INVALID_CURRENT]: $localize`The current password is incorrect.`,
  [ErrorCode.PASSWORD_SAME_AS_TEMPORARY]: $localize`Choose a password that differs from the temporary one.`,
  [ErrorCode.PASSWORD_TEMPORARY_EXPIRED]: $localize`The temporary password has expired. Ask for a new one through the link in the email that brought it.`,
  [ErrorCode.ROLE_NOT_ASSIGNABLE]: $localize`This role cannot be assigned to a business account.`,
  [ErrorCode.CLIENT_ADMINISTRATOR_PROTECTED]: $localize`This is the main administrator of the business: it cannot be deactivated or lose the administrator role.`,
  [ErrorCode.PLATFORM_MANAGER_SELF_DEACTIVATION]: $localize`You cannot deactivate your own account.`,
  [ErrorCode.PLATFORM_MANAGER_SEEDED_NOT_DEACTIVATABLE]: $localize`The initial platform manager cannot be deactivated.`,

  // Agreement template lifecycle
  [ErrorCode.AGREEMENT_TEMPLATE_NOT_EDITABLE]: agreementTemplateNotEditableMessage,
  [ErrorCode.AGREEMENT_TEMPLATE_NOT_ACTIVATABLE]: agreementTemplateNotActivatableMessage,
  [ErrorCode.AGREEMENT_TEMPLATE_NOT_DELETABLE]: agreementTemplateNotDeletableMessage,
  [ErrorCode.AGREEMENT_TEMPLATE_CONCURRENT_ACTIVATION]: $localize`Another template was activated concurrently. The list has been refreshed — please retry.`,
  [ErrorCode.AGREEMENT_PDF_RENDERING_FAILED]: $localize`The PDF could not be generated. Please try again.`,

  // Agreement signing flow (FR-03)
  [ErrorCode.AGREEMENT_TEMPLATE_NO_ACTIVE]: $localize`There is no active agreement version. Ask an administrator to activate one.`,
  [ErrorCode.AGREEMENT_TEMPLATE_NOT_ACTIVE]: agreementTemplateNotActiveMessage,
  [ErrorCode.AGREEMENT_SIGNING_ALREADY_SIGNED]: $localize`This rental has already been signed and is now active.`,
  [ErrorCode.AGREEMENT_SIGNING_RENTAL_VERSION_MISMATCH]: $localize`The rental data changed since this screen was loaded. It has been reloaded — please review and try again.`,
  [ErrorCode.AGREEMENT_SIGNING_RENTAL_NOT_AWAITING_SIGNATURE]:
    agreementSigningRentalNotAwaitingSignatureMessage,
  [ErrorCode.AGREEMENT_SIGNING_INVALID_SIGNATURE_IMAGE]: $localize`The signature image is invalid. Please sign again.`,
  [ErrorCode.AGREEMENT_PLACEHOLDER_UNRESOLVED]: agreementPlaceholderUnresolvedMessage,

  // Emailed links
  [ErrorCode.USERS_LINK_UNUSABLE]: $localize`This link is not valid. Ask for a new one.`,
  [ErrorCode.USERS_TEMPORARY_PASSWORD_STILL_VALID]: $localize`Your temporary password is still valid. Nothing was sent.`,
  [ErrorCode.USERS_TEMPORARY_PASSWORD_RENEWAL_LIMIT_REACHED]: $localize`The limit of temporary password requests is reached. Contact a platform manager.`,

  // Damage reports (maintenance)
  [ErrorCode.MAINTENANCE_EQUIPMENT_NOT_IN_RENTAL]: maintenanceEquipmentNotInRentalMessage,
  [ErrorCode.MAINTENANCE_DAMAGE_REPORT_POINTS_MIXED]: maintenanceDamageReportPointsMixedMessage,

  // ── Field-level validation codes (matched against FieldError.code) ────────
  // Derived from Bean Validation annotations as validation.<snake_case_annotation_name>
  // resolveFieldErrorMessage() uses these before falling back to field.message

  'validation.password_confirmed': $localize`Passwords do not match`,
  'validation.reason_required_for_status': $localize`Give a reason for this status change.`,
  'validation.not_null': $localize`This field is required.`,
  'validation.not_blank': $localize`This field is required.`,
  'validation.not_empty': $localize`This field is required.`,
  'validation.size': validationSizeMessage,
  'validation.min': validationMinMessage,
  'validation.max': validationMaxMessage,
  'validation.decimal_min': validationDecimalMinMessage,
  'validation.decimal_max': validationDecimalMaxMessage,
  'validation.digits': validationDigitsMessage,
  'validation.positive': $localize`Must be greater than zero.`,
  'validation.positive_or_zero': $localize`Must be zero or greater.`,
  'validation.negative': $localize`Must be less than zero.`,
  'validation.negative_or_zero': $localize`Must be zero or less.`,
  'validation.email': $localize`Enter a valid email address.`,
  'validation.pattern': $localize`The value does not match the required format.`,
  'validation.not_before': validationNotBeforeMessage,
  'validation.past': $localize`Must be a date in the past.`,
  'validation.past_or_present': $localize`Must be today or earlier.`,
  'validation.country_code': $localize`Enter a valid two-letter country code, for example DE.`,
  'validation.future': $localize`Must be a date in the future.`,
  'validation.future_or_present': $localize`Must be today or later.`,
  'validation.assert_true': $localize`Must be accepted.`,
  'validation.assert_false': $localize`Must not be set.`,

  // User settings (field: 'settings') — only 'locale' is validated today
  'validation.supported_user_settings': $localize`This language is not supported.`,

  // Class-level rental pricing rules (field: null — render as a general form message)
  'validation.special_tariff_consistency': $localize`A fixed price requires a special tariff — both must be set together.`,
  'validation.special_tariff_and_discount_exclusive': $localize`A discount and a fixed price cannot be applied at the same time.`,

  // Cross-field date range rule (field: null; params.from/params.to name the invalid pair)
  'validation.valid_date_range': validDateRangeMessage,

  // Class-level range-size rule (field: null; params.maxDays names the limit)
  'validation.max_date_range': maxDateRangeMessage,

  // Cross-client summary filter (field: clientSlugs)
  'validation.registered_clients': $localize`Choose only registered clients.`,

  // Class-level damage report rule (field: null) — should be unreachable since the UI always
  // supplies exactly one of rentalId/customerId, kept as a safety net
  [ErrorCode.RESPONSIBLE_PARTY_REQUIRED]: $localize`Select either a rental or a customer to attach this report to — not both, not neither.`,

  // Rental point registry
  [ErrorCode.POINT_SLUG_DUPLICATE]: $localize`Your business already has a rental point with this slug. The slug must be unique among the points of your business.`,
  [ErrorCode.POINT_STATUS_TRANSITION_FORBIDDEN]: $localize`This status change is not allowed for the rental point. A permanently closed point cannot be edited.`,
  [ErrorCode.POINT_LOCATION_CURRENCY_MISMATCH]: $localize`The currency of the chosen country does not match the business currency. Choose a location in a country that uses the business currency.`,
  [ErrorCode.POINT_CATALOG_NEW_POINT_CLOSED]: $localize`A new rental point can't be added as permanently closed. Choose another status.`,
  [ErrorCode.TENANTS_CLIENT_NOT_ESTABLISHED]: $localize`Your account is not linked to a business yet. Ask a platform manager to set it up.`,
  [ErrorCode.TENANTS_CLIENT_NOT_YET_ACTIVE]: $localize`Your business is not active yet. Ask a platform manager to activate it.`,
  [ErrorCode.TENANTS_CLIENT_FIRST_PASSWORD_REQUIRED]: $localize`Set your own password first. Nothing else is available until then.`,
  [ErrorCode.TENANTS_CLIENT_SUSPENDED]: $localize`Your business is suspended. Contact a platform manager to restore access.`,
  [ErrorCode.SELF_REGISTRATION_CLOSED]: $localize`Sign-up is closed at the moment. Please try again later.`,
  [ErrorCode.SELF_REGISTRATION_SOURCE_LIMIT]: selfRegistrationSourceLimitMessage,
  [ErrorCode.SELF_REGISTRATION_DAILY_CAP]: selfRegistrationDailyCapMessage,
  [ErrorCode.SUBSCRIPTIONS_LIMIT_REACHED]: limitReachedMessage,
  [ErrorCode.GEO_PUBLIC_WRITES_SOURCE_LIMIT]: geoPublicWritesSourceLimitMessage,
  [ErrorCode.TENANTS_CLIENT_CLOSED]: $localize`Your business is closed. Access is no longer available.`,
  [ErrorCode.AUTH_SIGN_IN_REFUSED]: $localize`Sign-in was refused. This account cannot be used here, or its business cannot be signed into. Sign in with another account.`,

  [ErrorCode.STORAGE_LINK_INVALID]: $localize`This download link is not valid for your account. Open the link from your own email, or sign in as the user who requested the file.`,
  [ErrorCode.STORAGE_LINK_EXPIRED]: $localize`This download link has expired. Request a new export to get a fresh link.`,
  [ErrorCode.STORAGE_FILE_GONE]: $localize`This file is no longer available. Request a new export to get a fresh file.`,

  [ErrorCode.RESTORE_RUN_IN_PROGRESS]: $localize`A restore of this client is already in progress. Finish it before starting another.`,
  [ErrorCode.RESTORE_RUN_STEP_OUT_OF_ORDER]: $localize`This step cannot be marked done now: steps are done in order, once each.`,
  [ErrorCode.RESTORE_RUN_CLIENT_NOT_SUSPENDED]: $localize`The client must be suspended for this step of the restore. Suspend it from the client page first.`,
  [ErrorCode.RESTORE_RUN_STEPS_INCOMPLETE]: $localize`The restore cannot be completed while a step is not done.`,
  [ErrorCode.RESTORE_RUN_ABANDON_AFTER_RESTORE]: $localize`The restore cannot be abandoned after the records were replaced. Finish it as completed or rolled back.`,
  [ErrorCode.RESTORE_RUN_ALREADY_FINISHED]: $localize`This restore is already finished.`,

  [ErrorCode.ANALYTICS_REBUILD_IN_PROGRESS]: $localize`A rebuild of this client is already running. Wait for it to finish before starting another.`,

  // Geo locations
  [ErrorCode.GEO_CITY_NOT_FOUND]: $localize`The chosen city was not found. Choose the city again.`,
  [ErrorCode.GEO_CITY_NOT_IN_COUNTRY]: $localize`The chosen city is not in the chosen country. Choose the city again.`,

  // Equipment ownership by rental point
  [ErrorCode.EQUIPMENT_POINT_REQUIRED]: $localize`Select the rental point this equipment belongs to.`,
  [ErrorCode.EQUIPMENT_POINT_NOT_ACCEPTING]: $localize`This rental point is permanently closed and does not accept equipment.`,

  // Business settings
  [ErrorCode.SETTINGS_KEY_NOT_EDITABLE]: $localize`This setting can no longer be edited. The list has been refreshed.`,
  [ErrorCode.SETTINGS_LEVEL_NOT_PERMITTED]: $localize`This setting cannot be changed at this level.`,
  [ErrorCode.SETTINGS_VALUE_INVALID]: $localize`The value does not satisfy the setting's rules.`,
  [ErrorCode.SETTINGS_VERSION_CONFLICT]: $localize`This setting was changed by another administrator. The latest value has been loaded — review it and try again.`,
  [ErrorCode.SETTINGS_CURRENCY_BUSINESS_LEVEL_ONLY]: $localize`The currency symbol is set for the whole business and cannot be changed for a single rental point.`,
  [ErrorCode.CLIENT_SLUG_DUPLICATE]: clientSlugDuplicateMessage,
  [ErrorCode.CLIENT_SLUG_RESERVED]: clientSlugReservedMessage,
  [ErrorCode.CLIENT_SLUG_MALFORMED]: $localize`The business address name is not in a valid format.`,
  [ErrorCode.CLIENT_LOCATION_UNKNOWN]: $localize`The chosen business location does not exist. Choose the location again.`,
  [ErrorCode.CLIENT_CURRENCY_NOT_LEGAL_TENDER]: clientCurrencyNotLegalTenderMessage,
  [ErrorCode.CLIENT_BUSINESS_LOCATION_OUTSIDE_COUNTRY]: clientLocationOutsideCountryMessage,
  [ErrorCode.CLIENT_STATUS_TRANSITION_FORBIDDEN]: $localize`This status change is not allowed for the client in its current status. A closed client cannot be reopened.`,
  [ErrorCode.CLIENT_CLOSED_NOT_EDITABLE]: $localize`A closed client cannot be edited.`,
  [ErrorCode.CLIENT_ADMINISTRATOR_INVALID]: $localize`This user can't be the administrator. They must be an active user with the Admin role.`,
  'validation.iso_currency': $localize`Enter a valid ISO 4217 currency code, for example EUR.`,
  'validation.setting_scope_consistency': $localize`A rental point must be given exactly when the level is a rental point.`,

  // Operating scope
  [ErrorCode.SCOPE_NOT_ESTABLISHED]: $localize`No working point is assigned to you. Ask an administrator to assign one.`,
  [ErrorCode.SCOPE_CALLER_SUPPLIED]: $localize`The app sent an invalid request. Please report this issue.`,
  [ErrorCode.SCOPE_POINT_HEADER_INVALID]: $localize`The app sent an invalid working point. Please report this issue.`,
  [ErrorCode.SETTINGS_WORKING_POINT_NOT_APPLICABLE]: $localize`Your account has no working point to assign.`,
  [ErrorCode.RENTAL_POINT_PERMANENTLY_CLOSED]: rentalPointPermanentlyClosedMessage,
  [ErrorCode.RENTAL_POINT_INACTIVE]: rentalPointInactiveMessage,
  [ErrorCode.RENTAL_RETURN_POINT_NOT_ACCEPTING]: rentalReturnPointNotAcceptingMessage,

  [ErrorCode.CATALOG_FILE_TOO_LARGE]: catalogFileTooLargeMessage,
  [ErrorCode.CATALOG_FILE_UNSUPPORTED_FORMAT]: $localize`This file type isn't supported. Upload an .xlsx file saved from Excel or a compatible app.`,
  [ErrorCode.CATALOG_FILE_UNREADABLE]: $localize`We couldn't read this file. Open it in Excel, save it again as .xlsx and retry.`,
  [ErrorCode.CATALOG_FILE_UNSAFE]: $localize`This file can't be accepted because it contains macros, links or other unsafe content. Save a plain .xlsx copy and retry.`,
  [ErrorCode.CATALOG_FILE_TOO_MANY_ROWS]: catalogFileTooManyRowsMessage,
  [ErrorCode.CATALOG_FILE_WRONG_CATALOG]: $localize`This file is for a different catalog. Download the template of this catalog and use it instead.`,
  [ErrorCode.CATALOG_FILE_TEMPLATE_OUTDATED]: $localize`This file was made from an old template. Download a new template or export, and copy your rows into it.`,
  [ErrorCode.CATALOG_FILE_HEADERS_INVALID]: $localize`The column headers don't match the template. Don't rename, move or delete header cells.`,
  [ErrorCode.CATALOG_FILE_ROWS_INVALID]: catalogFileRowsInvalidMessage,
  [ErrorCode.CATALOG_FILE_BUSY]: $localize`Another import is running. Try again in a minute.`,

  [ErrorCode.CATALOG_CELL_FORMULA_NOT_ALLOWED]: $localize`This cell holds a formula. Replace it with a plain value.`,
  [ErrorCode.CATALOG_CELL_DATE_EXPECTED]: $localize`Enter a date in this cell.`,
  [ErrorCode.CATALOG_CELL_DATE_HAS_TIME]: $localize`Enter a date without a time.`,
  [ErrorCode.CATALOG_CELL_DATE_OUT_OF_RANGE]: catalogCellDateOutOfRangeMessage,
  [ErrorCode.CATALOG_CELL_NUMBER_EXPECTED]: $localize`Enter a number in this cell.`,
  [ErrorCode.CATALOG_CELL_FRACTION_NOT_ALLOWED]: $localize`Enter a whole number without a fraction.`,
  [ErrorCode.CATALOG_CELL_SCALE_EXCEEDED]: catalogCellScaleExceededMessage,
  [ErrorCode.CATALOG_CELL_VALUE_NOT_ALLOWED]: catalogCellValueNotAllowedMessage,
  [ErrorCode.CATALOG_CELL_UNEXPECTED_TYPE]: $localize`This cell holds an unsupported kind of value. Enter plain text, a number or a date.`,
  [ErrorCode.CATALOG_ROW_DUPLICATE_KEY]: catalogRowDuplicateKeyMessage,
  [ErrorCode.CATALOG_REFERENCE_NOT_FOUND]: $localize`The item this cell refers to doesn't exist.`,
};

// ─────────────────────────────────────────────────────────────────────────────
// Helper functions for parameterized messages (response-level codes)
// ─────────────────────────────────────────────────────────────────────────────

function resourceNotFoundMessage(params: Record<string, unknown>): string {
  if (params['resourceName'] !== 'Rental') {
    return $localize`The requested item was not found.`;
  }
  const identifier = params['identifier'];
  if (identifier != null && String(identifier).length > 0) {
    return $localize`Rental #${String(identifier)}:identifier: was not found at your current working point.`;
  }
  return $localize`This rental was not found at your current working point.`;
}

function referenceNotFoundMessage(params: Record<string, unknown>): string {
  if (params['resourceName'] === 'EquipmentType') {
    return $localize`The selected equipment type no longer exists. Choose another type.`;
  }
  return $localize`A referenced item no longer exists. Please refresh and try again.`;
}

function resourceConflictMessage(params: Record<string, unknown>): string {
  if (params['resourceName'] === 'Transaction') {
    return $localize`This operation could not be completed. Please try again.`;
  }
  const identifier = params['identifier'];
  if (typeof identifier === 'string' && identifier.length > 0) {
    return $localize`"${identifier}:identifier:" already exists.`;
  }
  return $localize`This record already exists.`;
}

function sharedEquipmentNotAvailableMessage(params: Record<string, unknown>): string {
  const ids = params['identifiers'];
  if (Array.isArray(ids) && ids.length > 0) {
    return $localize`Equipment ${ids.map(String).join(', ')}:ids: is out of service and cannot be rented.`;
  }
  return $localize`The selected equipment is out of service.`;
}

function sharedEquipmentNotFoundMessage(params: Record<string, unknown>): string {
  const ids = params['identifiers'];
  if (Array.isArray(ids) && ids.length > 0) {
    return $localize`Equipment ${ids.map(String).join(', ')}:ids: could not be found. Nothing was changed.`;
  }
  return $localize`One or more equipment items could not be found. Nothing was changed.`;
}

function maintenanceEquipmentNotInRentalMessage(params: Record<string, unknown>): string {
  const ids = params['identifiers'];
  const rentalId = params['rentalId'];
  if (Array.isArray(ids) && ids.length > 0 && rentalId != null) {
    return $localize`Equipment ${ids.map(String).join(', ')}:ids: is not part of rental #${String(rentalId)}:rentalId:. Nothing was changed.`;
  }
  return $localize`One or more items are not part of this rental. Nothing was changed.`;
}

function maintenanceDamageReportPointsMixedMessage(params: Record<string, unknown>): string {
  const pointSlugs = params['pointSlugs'];
  if (Array.isArray(pointSlugs) && pointSlugs.length > 0) {
    return $localize`The selected equipment belongs to several rental points (${pointSlugs.map(String).join(', ')}:pointSlugs:). Name the rental, or file a separate report for each point's equipment.`;
  }
  return $localize`The selected equipment belongs to several rental points. Name the rental, or file a separate report for each point's equipment.`;
}

function clientSlugDuplicateMessage(params: Record<string, unknown>): string {
  const slug = params['slug'];
  if (typeof slug === 'string' && slug.length > 0) {
    return $localize`A client with the slug ${slug}:slug: already exists.`;
  }
  return $localize`A client with this slug already exists.`;
}

function clientSlugReservedMessage(params: Record<string, unknown>): string {
  const slug = params['slug'];
  if (typeof slug === 'string' && slug.length > 0) {
    return $localize`The slug ${slug}:slug: is reserved by the platform. Choose another one.`;
  }
  return $localize`This slug is reserved by the platform. Choose another one.`;
}

function clientCurrencyNotLegalTenderMessage(params: Record<string, unknown>): string {
  const currency = params['currency'];
  const country = params['country'];
  if (typeof currency === 'string' && typeof country === 'string') {
    return $localize`The currency ${currency}:currency: is not legal tender in ${country}:country:.`;
  }
  return $localize`The currency is not legal tender in the country of the business location.`;
}

function clientLocationOutsideCountryMessage(params: Record<string, unknown>): string {
  const country = params['country'];
  if (typeof country === 'string' && country.length > 0) {
    return $localize`The business location must stay in ${country}:country:.`;
  }
  return $localize`The business location must stay in the client's country.`;
}

function insufficientBalanceMessage(params: Record<string, unknown>): string {
  const available = params['available'];
  const requested = params['requested'];
  if (typeof available === 'number' && typeof requested === 'number') {
    return $localize`Insufficient balance. Available: ${available.toFixed(2)}:available:, requested: ${requested.toFixed(2)}:requested:.`;
  }
  return $localize`The account balance is insufficient for this operation.`;
}

function financePointInactiveMessage(params: Record<string, unknown>): string {
  const pointSlug = params['pointSlug'];
  if (typeof pointSlug === 'string' && pointSlug.length > 0) {
    return $localize`Rental point ${pointSlug}:pointSlug: is suspended and cannot receive or pay out money. Choose another point or contact an administrator.`;
  }
  return $localize`This rental point is suspended and cannot receive or pay out money. Choose another point or contact an administrator.`;
}

function financePointPermanentlyClosedMessage(params: Record<string, unknown>): string {
  const pointSlug = params['pointSlug'];
  if (typeof pointSlug === 'string' && pointSlug.length > 0) {
    return $localize`Rental point ${pointSlug}:pointSlug: is permanently closed and cannot receive or pay out money. Choose another point.`;
  }
  return $localize`This rental point is permanently closed and cannot receive or pay out money. Choose another point.`;
}

function financePointInsufficientCashMessage(params: Record<string, unknown>): string {
  const available = params['cashPosition'];
  if (typeof available === 'number') {
    return $localize`Not enough cash in the drawer. Available: ${available.toFixed(2)}:available:.`;
  }
  return $localize`There is not enough cash in the drawer for this amount.`;
}

function financePointInsufficientTerminalMessage(params: Record<string, unknown>): string {
  const available = params['cardTerminalPosition'];
  if (typeof available === 'number') {
    return $localize`Not enough funds on the terminal account. Available: ${available.toFixed(2)}:available:.`;
  }
  return $localize`There is not enough money on the terminal account for this amount.`;
}

function insufficientFundsMessage(params: Record<string, unknown>): string {
  const available = params['available'];
  const requested = params['requested'];
  if (typeof available === 'number' && typeof requested === 'number') {
    return $localize`The customer has insufficient funds. Available: ${available.toFixed(2)}:available:, required: ${requested.toFixed(2)}:required:.`;
  }
  return $localize`The customer has insufficient funds for this rental.`;
}

function rentalEquipmentNotAvailableMessage(params: Record<string, unknown>): string {
  const ids = params['unavailableIds'];
  if (Array.isArray(ids) && ids.length > 0) {
    return $localize`Equipment ${ids.map(String).join(', ')}:ids: is already rented out.`;
  }
  return $localize`The selected equipment is already rented out.`;
}

function rentalPointPermanentlyClosedMessage(params: Record<string, unknown>): string {
  const pointSlug = params['pointSlug'];
  if (typeof pointSlug === 'string' && pointSlug.length > 0) {
    return $localize`Rental point ${pointSlug}:pointSlug: is permanently closed. Its equipment cannot be rented.`;
  }
  return $localize`Your working point is permanently closed. Its equipment cannot be rented.`;
}

function rentalPointInactiveMessage(params: Record<string, unknown>): string {
  const pointSlug = params['pointSlug'];
  if (typeof pointSlug === 'string' && pointSlug.length > 0) {
    return $localize`Rental point ${pointSlug}:pointSlug: is suspended and does not accept new rentals or equipment. Switch to another point or contact an administrator.`;
  }
  return $localize`Your working point is suspended and does not accept new rentals or equipment. Switch to another point or contact an administrator.`;
}

function rentalReturnPointNotAcceptingMessage(params: Record<string, unknown>): string {
  const pointSlug = params['pointSlug'];
  const hasSlug = typeof pointSlug === 'string' && pointSlug.length > 0;
  if (params['pointStatus'] === 'PERMANENTLY_CLOSED') {
    return hasSlug
      ? $localize`Rental point ${pointSlug}:pointSlug: is permanently closed and does not accept returns. Switch to another point.`
      : $localize`Your working point is permanently closed and does not accept returns. Switch to another point.`;
  }
  if (params['pointStatus'] === 'INACTIVE') {
    return hasSlug
      ? $localize`Rental point ${pointSlug}:pointSlug: is suspended and accepts returns only for its own rentals. Switch to another point.`
      : $localize`Your working point is suspended and accepts returns only for its own rentals. Switch to another point.`;
  }
  return hasSlug
    ? $localize`Rental point ${pointSlug}:pointSlug: is not accepting returns. Switch to another point.`
    : $localize`Your working point is not accepting returns. Switch to another point.`;
}

function rentalStatusInvalidMessage(params: Record<string, unknown>): string {
  const currentStatus = params['currentStatus'];
  if (typeof currentStatus === 'string' && currentStatus.length > 0) {
    return $localize`This rental is no longer active (current status: ${currentStatus}:currentStatus:).`;
  }
  return $localize`This rental is no longer active.`;
}

function debtWriteOffNotAllowedMessage(params: Record<string, unknown>): string {
  const shortfall = params['shortfall'];
  const tolerance = params['tolerance'];
  if (typeof shortfall === 'number' && typeof tolerance === 'number') {
    return $localize`The remaining shortfall of ${shortfall.toFixed(2)}:shortfall: exceeds the automatic write-off limit of ${tolerance.toFixed(2)}:tolerance:. Settle this rental manually first.`;
  }
  return $localize`The remaining shortfall is too large to write off automatically. Settle this rental manually first.`;
}

function agreementTemplateNotEditableMessage(params: Record<string, unknown>): string {
  const currentStatus = params['currentStatus'];
  if (typeof currentStatus === 'string' && currentStatus.length > 0) {
    return $localize`This template can no longer be edited (current status: ${currentStatus}:currentStatus:).`;
  }
  return $localize`This template can no longer be edited.`;
}

function agreementTemplateNotActivatableMessage(params: Record<string, unknown>): string {
  const currentStatus = params['currentStatus'];
  if (typeof currentStatus === 'string' && currentStatus.length > 0) {
    return $localize`This template cannot be activated (current status: ${currentStatus}:currentStatus:).`;
  }
  return $localize`This template cannot be activated.`;
}

function agreementTemplateNotDeletableMessage(params: Record<string, unknown>): string {
  const currentStatus = params['currentStatus'];
  if (typeof currentStatus === 'string' && currentStatus.length > 0) {
    return $localize`This template cannot be deleted (current status: ${currentStatus}:currentStatus:).`;
  }
  return $localize`This template cannot be deleted.`;
}

function agreementTemplateNotActiveMessage(params: Record<string, unknown>): string {
  const requestedTemplateId = params['requestedTemplateId'];
  const activeTemplateId = params['activeTemplateId'];
  if (requestedTemplateId != null && activeTemplateId != null) {
    return $localize`The agreement text changed since this screen was loaded (was version ${String(requestedTemplateId)}:requestedTemplateId:, now ${String(activeTemplateId)}:activeTemplateId:). Please review the updated text and try again.`;
  }
  return $localize`The agreement text changed since this screen was loaded. Please review the updated text and try again.`;
}

function agreementPlaceholderUnresolvedMessage(params: Record<string, unknown>): string {
  const placeholder = params['placeholder'];
  if (typeof placeholder === 'string' && placeholder.length > 0) {
    return $localize`The agreement cannot be shown or signed: the value for "${placeholder}:placeholder:" is not filled in. Ask an administrator to fill it in or remove it from the agreement template.`;
  }
  return $localize`The agreement cannot be shown or signed: a value required by the agreement template is not filled in. Ask an administrator to fix it.`;
}

function agreementSigningRentalNotAwaitingSignatureMessage(
  params: Record<string, unknown>,
): string {
  const currentStatus = params['currentStatus'];
  if (typeof currentStatus === 'string' && currentStatus.length > 0) {
    return $localize`This rental is no longer awaiting signature (current status: ${currentStatus}:currentStatus:).`;
  }
  return $localize`This rental is no longer awaiting signature.`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Helper functions for parameterized messages (field-level validation codes)
// ─────────────────────────────────────────────────────────────────────────────

function validationSizeMessage(params: Record<string, unknown>): string {
  const min = params['min'];
  const max = params['max'];
  const hasMin = typeof min === 'number' && min > 0;
  const hasMax = typeof max === 'number' && max < 2_147_483_647;
  if (hasMin && hasMax) {
    return $localize`Must be between ${min}:min: and ${max}:max: characters.`;
  }
  if (hasMin) {
    return $localize`Must be at least ${min}:min: characters.`;
  }
  if (hasMax) {
    return $localize`Must be at most ${max}:max: characters.`;
  }
  return $localize`The value is too short or too long.`;
}

function validationMinMessage(params: Record<string, unknown>): string {
  const value = params['value'];
  if (typeof value === 'number') {
    return $localize`Must be at least ${value}:value:.`;
  }
  return $localize`The value is too small.`;
}

function validationMaxMessage(params: Record<string, unknown>): string {
  const value = params['value'];
  if (typeof value === 'number') {
    return $localize`Must be no more than ${value}:value:.`;
  }
  return $localize`The value is too large.`;
}

function validationDecimalMinMessage(params: Record<string, unknown>): string {
  const value = params['value'];
  const inclusive = params['inclusive'];
  if (typeof value === 'string' || typeof value === 'number') {
    return inclusive === false
      ? $localize`Must be greater than ${value}:value:.`
      : $localize`Must be at least ${value}:value:.`;
  }
  return $localize`The value is too small.`;
}

function validationDecimalMaxMessage(params: Record<string, unknown>): string {
  const value = params['value'];
  const inclusive = params['inclusive'];
  if (typeof value === 'string' || typeof value === 'number') {
    return inclusive === false
      ? $localize`Must be less than ${value}:value:.`
      : $localize`Must be at most ${value}:value:.`;
  }
  return $localize`The value is too large.`;
}

const DATE_RANGE_PARAM_LABELS: Record<string, string> = {
  from: $localize`Created from`,
  to: $localize`Created to`,
  returnedFrom: $localize`Returned from`,
  returnedTo: $localize`Returned to`,
  activeFrom: $localize`Active from`,
  activeTo: $localize`Active to`,
};

function validationNotBeforeMessage(params: Record<string, unknown>): string {
  const value = params['value'];
  if (typeof value === 'string' && value.length > 0) {
    return $localize`Must be on or after ${value}:value:.`;
  }
  return $localize`The date is too early.`;
}

function validDateRangeMessage(params: Record<string, unknown>): string {
  const from = params['from'];
  const to = params['to'];
  const fromLabel = typeof from === 'string' ? (DATE_RANGE_PARAM_LABELS[from] ?? from) : undefined;
  const toLabel = typeof to === 'string' ? (DATE_RANGE_PARAM_LABELS[to] ?? to) : undefined;
  if (fromLabel && toLabel) {
    return $localize`"${fromLabel}:from:" must be on or before "${toLabel}:to:".`;
  }
  return $localize`The start date must be on or before the end date.`;
}

function maxDateRangeMessage(params: Record<string, unknown>): string {
  const maxDays = params['maxDays'];
  if (typeof maxDays === 'number') {
    return $localize`The selected range must not exceed ${maxDays}:maxDays: days.`;
  }
  return $localize`The selected date range is too large.`;
}

function validationDigitsMessage(params: Record<string, unknown>): string {
  const integer = params['integer'];
  const fraction = params['fraction'];
  if (typeof integer === 'number' && typeof fraction === 'number') {
    return fraction === 0
      ? $localize`Must have at most ${integer}:integer: digits.`
      : $localize`Must have at most ${integer}:integer: digits and ${fraction}:fraction: decimal places.`;
  }
  return $localize`The value has too many digits.`;
}

function retryAfterText(params: Record<string, unknown>): string {
  const seconds = Number(params['retryAfterSeconds']);
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  if (seconds < 60) return $localize`Try again in ${Math.ceil(seconds)}:seconds: s.`;
  if (seconds < 3600) return $localize`Try again in ${Math.ceil(seconds / 60)}:minutes: min.`;
  return $localize`Try again in ${Math.ceil(seconds / 3600)}:hours: h.`;
}

function withRetryAfter(message: string, params: Record<string, unknown>): string {
  const retry = retryAfterText(params);
  return retry ? `${message} ${retry}` : message;
}

function rateLimitedMessage(params: Record<string, unknown>): string {
  return withRetryAfter($localize`Too many requests from your network.`, params);
}

function selfRegistrationSourceLimitMessage(params: Record<string, unknown>): string {
  return withRetryAfter($localize`Too many sign-up attempts from your network.`, params);
}

function selfRegistrationDailyCapMessage(params: Record<string, unknown>): string {
  return withRetryAfter($localize`The daily sign-up limit has been reached.`, params);
}

function geoPublicWritesSourceLimitMessage(params: Record<string, unknown>): string {
  return withRetryAfter($localize`Too many places were added from your network.`, params);
}

function limitReachedMessage(params: Record<string, unknown>): string {
  const raw = params['limit'];
  const limit = typeof raw === 'number' && raw >= 0 ? raw : null;
  switch (params['dimension']) {
    case 'RENTAL_POINTS':
      return limit === null
        ? $localize`Your business has reached its rental point limit. Contact the platform to raise it.`
        : $localize`Your business has reached its limit of ${limit}:limit: rental points. Contact the platform to raise it.`;
    case 'USER_ACCOUNTS':
      return limit === null
        ? $localize`Your business has reached its user account limit. Contact the platform to raise it.`
        : $localize`Your business has reached its limit of ${limit}:limit: user accounts. Contact the platform to raise it.`;
    case 'EQUIPMENT_UNITS':
      return limit === null
        ? $localize`Your business has reached its equipment unit limit. Contact the platform to raise it.`
        : $localize`Your business has reached its limit of ${limit}:limit: equipment units. Contact the platform to raise it.`;
    default:
      return $localize`Your business has reached a subscription limit. Contact the platform to raise it.`;
  }
}

export function catalogFileLimitReachedMessage(params: Record<string, unknown>): string {
  const base = limitReachedMessage(params);
  const usage = params['usage'];
  const requested = params['requested'];
  const released = typeof params['released'] === 'number' ? params['released'] : 0;
  if (typeof usage !== 'number' || typeof requested !== 'number') return base;
  const detail = $localize`In use now: ${usage}:usage:. This file adds ${requested}:requested: and frees ${released}:released:. Remove rows, or decommission or permanently close others in the same file.`;
  return `${base} ${detail}`;
}

function catalogFileTooLargeMessage(params: Record<string, unknown>): string {
  const maxBytes = params['maxBytes'];
  if (typeof maxBytes === 'number') {
    const size = formatFileSize(maxBytes, $localize.locale ?? 'en-US');
    return $localize`The file is too large. The limit is ${size}:size:.`;
  }
  return $localize`The file is too large.`;
}

function catalogFileTooManyRowsMessage(params: Record<string, unknown>): string {
  const maxRows = params['maxRows'];
  if (typeof maxRows === 'number') {
    return $localize`Too many rows: the limit is ${maxRows}:maxRows: rows. Split the file into smaller files, or ask the platform to raise the limit if the catalog itself is larger.`;
  }
  return $localize`Too many rows. Split the file into smaller files, or ask the platform to raise the limit if the catalog itself is larger.`;
}

function catalogFileRowsInvalidMessage(params: Record<string, unknown>): string {
  const count = params['count'];
  if (typeof count === 'number') {
    return $localize`${count}:count: cells need fixing. Nothing was changed.`;
  }
  return $localize`Some cells need fixing. Nothing was changed.`;
}

function catalogCellDateOutOfRangeMessage(params: Record<string, unknown>): string {
  const min = params['min'];
  if (typeof min === 'string' && min.length > 0) {
    return $localize`The date is out of range. The earliest allowed date is ${min}:min:.`;
  }
  return $localize`The date is out of range.`;
}

function catalogCellScaleExceededMessage(params: Record<string, unknown>): string {
  const maxScale = params['maxScale'];
  if (typeof maxScale === 'number') {
    return $localize`Use at most ${maxScale}:maxScale: decimal places.`;
  }
  return $localize`Too many decimal places.`;
}

function catalogCellValueNotAllowedMessage(params: Record<string, unknown>): string {
  const allowed = params['allowed'];
  if (Array.isArray(allowed) && allowed.length > 0) {
    return $localize`This value isn't allowed. Allowed values: ${allowed.map(String).join(', ')}:allowed:.`;
  }
  return $localize`This value isn't allowed.`;
}

function catalogRowDuplicateKeyMessage(params: Record<string, unknown>): string {
  const key = params['key'];
  const rows = params['rows'];
  if (typeof key === 'string' && Array.isArray(rows) && rows.length > 0) {
    return $localize`Duplicate key ${key}:key: in rows ${rows.map(String).join(', ')}:rows:. Keep one of them.`;
  }
  return $localize`This key is used in several rows. Keep one of them.`;
}
