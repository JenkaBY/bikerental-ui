export const ErrorCode = {
  // shared.* — validation (400)
  VALIDATION_ERROR: 'shared.request.validation_failed',
  METHOD_ARGUMENTS_VALIDATION_FAILED: 'shared.method_arguments.validation_failed',
  HANDLER_METHOD_ERROR: 'shared.request.method_parameters_invalid',
  CONSTRAINT_VIOLATION: 'shared.request.constraint_violation',
  METHOD_ARGUMENT_TYPE_MISMATCH: 'shared.request.type_mismatch',
  REQUEST_PARAMS_MISSING: 'shared.request.param_missing',
  NOT_READABLE: 'shared.request.not_readable',
  RATE_LIMITED: 'shared.request.rate_limited',
  RESPONSIBLE_PARTY_REQUIRED: 'error.validation.responsible_party_required',

  // shared.* — request protocol (4xx, not user-data errors)
  REQUEST_METHOD_NOT_ALLOWED: 'shared.request.method_not_allowed',
  REQUEST_MEDIA_TYPE_NOT_SUPPORTED: 'shared.request.media_type_not_supported',
  API_VERSION_MISSING: 'shared.api.version_missing',
  API_VERSION_INVALID: 'shared.api.version_invalid',

  // shared.* — resource lifecycle (4xx/5xx)
  INTERNAL_SERVER_ERROR: 'shared.server.internal_error',
  RESOURCE_NOT_FOUND: 'shared.resource.not_found',
  REFERENCE_NOT_FOUND: 'shared.reference.not_found',
  RESOURCE_CONFLICT: 'shared.resource.conflict',
  RESOURCE_OPTIMISTIC_LOCK: 'shared.resource.optimistic_lock',
  SHARED_EQUIPMENT_NOT_AVAILABLE: 'shared.equipment.not_available',
  SHARED_EQUIPMENT_NOT_FOUND: 'shared.equipment.not_found',

  // finance.*
  INSUFFICIENT_BALANCE: 'finance.insufficient_balance',
  OVER_BUDGET_SETTLEMENT: 'finance.over_budget_settlement',
  INSUFFICIENT_HOLD: 'finance.insufficient_hold',
  FINANCE_POINT_INACTIVE: 'finance.point.inactive',
  FINANCE_POINT_PERMANENTLY_CLOSED: 'finance.point.permanently_closed',
  FINANCE_POINT_INSUFFICIENT_CASH: 'finance.point.insufficient_cash',
  FINANCE_POINT_INSUFFICIENT_TERMINAL: 'finance.point.insufficient_terminal',
  FINANCE_SHIFT_NOT_RUNNING: 'finance.shift.not_running',

  // rental.*
  INSUFFICIENT_FUNDS: 'rental.insufficient_funds',
  HOLD_REQUIRED: 'rental.hold.required',
  EQUIPMENT_NOT_AVAILABLE: 'rental.equipment.not_available',
  STATUS_INVALID: 'rental.status.invalid',
  WINDOW_ELAPSED: 'rental.window.elapsed',
  ACTIVATION_NOT_READY: 'rental.activation.not_ready',
  RENTAL_QUOTE_MISMATCH: 'rental.quote.mismatch',
  DEBT_WRITE_OFF_NOT_ALLOWED: 'rental.debt_write_off.not_allowed',
  RENTAL_POINT_PERMANENTLY_CLOSED: 'rental.point.permanently_closed',
  RENTAL_POINT_INACTIVE: 'rental.point.inactive',
  RENTAL_RETURN_POINT_NOT_ACCEPTING: 'rental.return.point_not_accepting',

  // tariff.* — return quote lifecycle
  TARIFF_QUOTE_NOT_FOUND: 'tariff.quote.not_found',
  TARIFF_QUOTE_EXPIRED: 'tariff.quote.expired',
  TARIFF_QUOTE_ALREADY_CONSUMED: 'tariff.quote.already_consumed',

  // tariff.* — special pricing
  TARIFF_SPECIAL_TYPE_INVALID: 'tariff.special.type_invalid',

  // identity.* — authentication & accounts
  AUTH_REQUIRED: 'identity.authentication.required',
  ACCESS_DENIED: 'identity.access.denied',
  USERNAME_DUPLICATE: 'identity.username.duplicate',
  EMAIL_DUPLICATE: 'identity.email.duplicate',
  PHONE_DUPLICATE: 'identity.phone.duplicate',
  PASSWORD_POLICY_VIOLATION: 'identity.password.policy_violation',
  PASSWORD_INVALID_CURRENT: 'identity.password.invalid_current',
  PASSWORD_SAME_AS_TEMPORARY: 'identity.password.same_as_temporary',
  PASSWORD_TEMPORARY_EXPIRED: 'identity.password.temporary_expired',
  SETTINGS_WORKING_POINT_NOT_APPLICABLE: 'identity.settings.working_point_not_applicable',
  ROLE_NOT_ASSIGNABLE: 'identity.role.not_assignable',
  CLIENT_ADMINISTRATOR_PROTECTED: 'identity.client_administrator.protected',
  PLATFORM_MANAGER_SELF_DEACTIVATION: 'identity.platform_manager.self_deactivation',
  PLATFORM_MANAGER_SEEDED_NOT_DEACTIVATABLE: 'identity.platform_manager.seeded_not_deactivatable',

  // agreement.* — template lifecycle
  AGREEMENT_TEMPLATE_NOT_EDITABLE: 'agreement.template.not_editable',
  AGREEMENT_TEMPLATE_NOT_ACTIVATABLE: 'agreement.template.not_activatable',
  AGREEMENT_TEMPLATE_NOT_DELETABLE: 'agreement.template.not_deletable',
  AGREEMENT_TEMPLATE_CONCURRENT_ACTIVATION: 'agreement.template.concurrent_activation',
  AGREEMENT_PDF_RENDERING_FAILED: 'agreement.pdf.rendering_failed',

  // agreement.* — signing flow (FR-03)
  AGREEMENT_TEMPLATE_NO_ACTIVE: 'agreement.template.no_active',
  AGREEMENT_TEMPLATE_NOT_ACTIVE: 'agreement.template.not_active',
  AGREEMENT_SIGNING_ALREADY_SIGNED: 'agreement.signing.already_signed',
  AGREEMENT_SIGNING_RENTAL_VERSION_MISMATCH: 'agreement.signing.rental_version_mismatch',
  AGREEMENT_SIGNING_RENTAL_NOT_AWAITING_SIGNATURE:
    'agreement.signing.rental_not_awaiting_signature',
  AGREEMENT_SIGNING_INVALID_SIGNATURE_IMAGE: 'agreement.signing.invalid_signature_image',
  AGREEMENT_PLACEHOLDER_UNRESOLVED: 'agreement.placeholder.unresolved',

  // maintenance.* — damage reports
  MAINTENANCE_EQUIPMENT_NOT_IN_RENTAL: 'maintenance.equipment.not_in_rental',
  MAINTENANCE_DAMAGE_REPORT_POINTS_MIXED: 'maintenance.damage_report.points_mixed',

  // point.* — rental point registry
  POINT_SLUG_DUPLICATE: 'point.slug.duplicate',
  POINT_STATUS_TRANSITION_FORBIDDEN: 'point.status.transition_forbidden',
  POINT_LOCATION_CURRENCY_MISMATCH: 'point.location.currency_mismatch',
  POINT_CATALOG_NEW_POINT_CLOSED: 'point.catalog.new_point_closed',

  // tenants.* — acting client
  TENANTS_CLIENT_NOT_ESTABLISHED: 'tenants.client.not_established',
  TENANTS_CLIENT_NOT_YET_ACTIVE: 'tenants.client.not_yet_active',
  TENANTS_CLIENT_FIRST_PASSWORD_REQUIRED: 'tenants.client.first_password_required',
  TENANTS_CLIENT_SUSPENDED: 'tenants.client.suspended',
  TENANTS_CLIENT_CLOSED: 'tenants.client.closed',
  AUTH_SIGN_IN_REFUSED: 'identity.sign_in.refused',
  SELF_REGISTRATION_CLOSED: 'tenants.self_registration.closed',
  SELF_REGISTRATION_SOURCE_LIMIT: 'tenants.self_registration.source_limit',
  SELF_REGISTRATION_DAILY_CAP: 'tenants.self_registration.daily_cap',

  // subscriptions.*
  SUBSCRIPTIONS_LIMIT_REACHED: 'subscriptions.limit.reached',

  // geo.* — city checks while creating a location
  GEO_CITY_NOT_FOUND: 'geo.city.not_found',
  GEO_CITY_NOT_IN_COUNTRY: 'geo.city.not_in_country',
  GEO_PUBLIC_WRITES_SOURCE_LIMIT: 'geo.public_writes.source_limit',

  // equipment.* — equipment ownership by rental point
  EQUIPMENT_POINT_REQUIRED: 'equipment.point.required',
  EQUIPMENT_POINT_NOT_ACCEPTING: 'equipment.point.not_accepting_equipment',
  EQUIPMENT_SERIAL_DUPLICATE: 'equipment.serial.duplicate',

  // scope.* — operating scope (working point resolved from the session)
  SCOPE_NOT_ESTABLISHED: 'scope.not_established',
  SCOPE_CALLER_SUPPLIED: 'scope.caller_supplied',
  SCOPE_POINT_HEADER_INVALID: 'scope.point_header_invalid',

  // settings.* — business settings
  SETTINGS_KEY_NOT_EDITABLE: 'settings.key.not_editable',
  SETTINGS_LEVEL_NOT_PERMITTED: 'settings.level.not_permitted',
  SETTINGS_VALUE_INVALID: 'settings.value.invalid',
  SETTINGS_VERSION_CONFLICT: 'settings.version.conflict',
  SETTINGS_CURRENCY_BUSINESS_LEVEL_ONLY: 'settings.currency.business_level_only',

  // tenants.* — client registry
  CLIENT_SLUG_DUPLICATE: 'tenants.client.slug_duplicate',
  CLIENT_SLUG_RESERVED: 'tenants.client.slug_reserved',

  // analytics.* — platform rebuild of client reporting data
  ANALYTICS_REBUILD_IN_PROGRESS: 'analytics.rebuild_in_progress',

  RESTORE_RUN_IN_PROGRESS: 'tenants.restore_run.in_progress',
  RESTORE_RUN_STEP_OUT_OF_ORDER: 'tenants.restore_run.step_out_of_order',
  RESTORE_RUN_CLIENT_NOT_SUSPENDED: 'tenants.restore_run.client_not_suspended',
  RESTORE_RUN_STEPS_INCOMPLETE: 'tenants.restore_run.steps_incomplete',
  RESTORE_RUN_ABANDON_AFTER_RESTORE: 'tenants.restore_run.abandon_after_restore',
  RESTORE_RUN_ALREADY_FINISHED: 'tenants.restore_run.already_finished',

  // storage.* — signed file download links
  STORAGE_LINK_INVALID: 'storage.link_invalid',
  STORAGE_LINK_EXPIRED: 'storage.link_expired',
  STORAGE_FILE_GONE: 'storage.file_gone',
  CLIENT_SLUG_MALFORMED: 'tenants.client.slug_malformed',
  CLIENT_LOCATION_UNKNOWN: 'tenants.client.location_unknown',
  CLIENT_CURRENCY_NOT_LEGAL_TENDER: 'tenants.client.currency_not_legal_tender',
  CLIENT_BUSINESS_LOCATION_OUTSIDE_COUNTRY: 'tenants.client.business_location_outside_country',
  CLIENT_STATUS_TRANSITION_FORBIDDEN: 'tenants.client.status_transition_forbidden',
  CLIENT_CLOSED_NOT_EDITABLE: 'tenants.client.closed_not_editable',
  CLIENT_ADMINISTRATOR_INVALID: 'tenants.client.administrator_invalid',

  // catalog_file.* — catalog spreadsheets
  CATALOG_FILE_TOO_LARGE: 'catalog_file.too_large',
  CATALOG_FILE_UNSUPPORTED_FORMAT: 'catalog_file.unsupported_format',
  CATALOG_FILE_UNREADABLE: 'catalog_file.unreadable',
  CATALOG_FILE_UNSAFE: 'catalog_file.unsafe',
  CATALOG_FILE_TOO_MANY_ROWS: 'catalog_file.too_many_rows',
  CATALOG_FILE_WRONG_CATALOG: 'catalog_file.wrong_catalog',
  CATALOG_FILE_TEMPLATE_OUTDATED: 'catalog_file.template_outdated',
  CATALOG_FILE_HEADERS_INVALID: 'catalog_file.headers_invalid',
  CATALOG_FILE_ROWS_INVALID: 'catalog_file.rows_invalid',
  CATALOG_FILE_BUSY: 'catalog_file.busy',
  CATALOG_CELL_FORMULA_NOT_ALLOWED: 'catalog_file.cell.formula_not_allowed',
  CATALOG_CELL_DATE_EXPECTED: 'catalog_file.cell.date_expected',
  CATALOG_CELL_DATE_HAS_TIME: 'catalog_file.cell.date_has_time',
  CATALOG_CELL_DATE_OUT_OF_RANGE: 'catalog_file.cell.date_out_of_range',
  CATALOG_CELL_NUMBER_EXPECTED: 'catalog_file.cell.number_expected',
  CATALOG_CELL_FRACTION_NOT_ALLOWED: 'catalog_file.cell.fraction_not_allowed',
  CATALOG_CELL_SCALE_EXCEEDED: 'catalog_file.cell.scale_exceeded',
  CATALOG_CELL_VALUE_NOT_ALLOWED: 'catalog_file.cell.value_not_allowed',
  CATALOG_CELL_UNEXPECTED_TYPE: 'catalog_file.cell.unexpected_type',
  CATALOG_ROW_DUPLICATE_KEY: 'catalog_file.row.duplicate_key',
  CATALOG_REFERENCE_NOT_FOUND: 'catalog_file.reference.not_found',

  // users.* — emailed links
  USERS_LINK_UNUSABLE: 'users.link.unusable',
  USERS_TEMPORARY_PASSWORD_STILL_VALID: 'users.temporary_password.still_valid',
  USERS_TEMPORARY_PASSWORD_RENEWAL_LIMIT_REACHED: 'users.temporary_password.renewal_limit_reached',
} as const;

export type ErrorCodeValue = (typeof ErrorCode)[keyof typeof ErrorCode];

const VALIDATION_CODES = new Set<string>([
  ErrorCode.VALIDATION_ERROR,
  ErrorCode.METHOD_ARGUMENTS_VALIDATION_FAILED,
  ErrorCode.HANDLER_METHOD_ERROR,
  ErrorCode.CONSTRAINT_VIOLATION,
  ErrorCode.METHOD_ARGUMENT_TYPE_MISMATCH,
  ErrorCode.REQUEST_PARAMS_MISSING,
  ErrorCode.NOT_READABLE,
  ErrorCode.RESPONSIBLE_PARTY_REQUIRED,
  ErrorCode.EQUIPMENT_POINT_REQUIRED,
  ErrorCode.SETTINGS_VALUE_INVALID,
]);

const DOMAIN_CODES = new Set<string>([
  ErrorCode.RESOURCE_NOT_FOUND,
  ErrorCode.REFERENCE_NOT_FOUND,
  ErrorCode.RESOURCE_CONFLICT,
  ErrorCode.RESOURCE_OPTIMISTIC_LOCK,
  ErrorCode.SHARED_EQUIPMENT_NOT_AVAILABLE,
  ErrorCode.SHARED_EQUIPMENT_NOT_FOUND,
  ErrorCode.MAINTENANCE_EQUIPMENT_NOT_IN_RENTAL,
  ErrorCode.EQUIPMENT_POINT_NOT_ACCEPTING,
  ErrorCode.EQUIPMENT_SERIAL_DUPLICATE,
  ErrorCode.INSUFFICIENT_BALANCE,
  ErrorCode.OVER_BUDGET_SETTLEMENT,
  ErrorCode.INSUFFICIENT_HOLD,
  ErrorCode.FINANCE_POINT_INACTIVE,
  ErrorCode.FINANCE_POINT_PERMANENTLY_CLOSED,
  ErrorCode.FINANCE_POINT_INSUFFICIENT_CASH,
  ErrorCode.FINANCE_POINT_INSUFFICIENT_TERMINAL,
  ErrorCode.FINANCE_SHIFT_NOT_RUNNING,
  ErrorCode.INSUFFICIENT_FUNDS,
  ErrorCode.HOLD_REQUIRED,
  ErrorCode.EQUIPMENT_NOT_AVAILABLE,
  ErrorCode.STATUS_INVALID,
  ErrorCode.WINDOW_ELAPSED,
  ErrorCode.ACTIVATION_NOT_READY,
  ErrorCode.RENTAL_QUOTE_MISMATCH,
  ErrorCode.DEBT_WRITE_OFF_NOT_ALLOWED,
  ErrorCode.RENTAL_POINT_PERMANENTLY_CLOSED,
  ErrorCode.RENTAL_POINT_INACTIVE,
  ErrorCode.RENTAL_RETURN_POINT_NOT_ACCEPTING,
  ErrorCode.TARIFF_QUOTE_NOT_FOUND,
  ErrorCode.TARIFF_QUOTE_EXPIRED,
  ErrorCode.TARIFF_QUOTE_ALREADY_CONSUMED,
  ErrorCode.TARIFF_SPECIAL_TYPE_INVALID,
  ErrorCode.USERNAME_DUPLICATE,
  ErrorCode.EMAIL_DUPLICATE,
  ErrorCode.PASSWORD_POLICY_VIOLATION,
  ErrorCode.PASSWORD_INVALID_CURRENT,
  ErrorCode.PASSWORD_SAME_AS_TEMPORARY,
  ErrorCode.PASSWORD_TEMPORARY_EXPIRED,
  ErrorCode.AGREEMENT_TEMPLATE_NOT_EDITABLE,
  ErrorCode.AGREEMENT_TEMPLATE_NOT_ACTIVATABLE,
  ErrorCode.AGREEMENT_TEMPLATE_NOT_DELETABLE,
  ErrorCode.AGREEMENT_TEMPLATE_CONCURRENT_ACTIVATION,
  ErrorCode.AGREEMENT_PDF_RENDERING_FAILED,
  ErrorCode.AGREEMENT_TEMPLATE_NO_ACTIVE,
  ErrorCode.AGREEMENT_TEMPLATE_NOT_ACTIVE,
  ErrorCode.AGREEMENT_SIGNING_ALREADY_SIGNED,
  ErrorCode.AGREEMENT_SIGNING_RENTAL_VERSION_MISMATCH,
  ErrorCode.AGREEMENT_SIGNING_RENTAL_NOT_AWAITING_SIGNATURE,
  ErrorCode.AGREEMENT_SIGNING_INVALID_SIGNATURE_IMAGE,
  ErrorCode.SCOPE_NOT_ESTABLISHED,
  ErrorCode.SCOPE_CALLER_SUPPLIED,
  ErrorCode.SCOPE_POINT_HEADER_INVALID,
  ErrorCode.SETTINGS_WORKING_POINT_NOT_APPLICABLE,
  ErrorCode.SETTINGS_KEY_NOT_EDITABLE,
  ErrorCode.SETTINGS_LEVEL_NOT_PERMITTED,
  ErrorCode.SETTINGS_VERSION_CONFLICT,
  ErrorCode.SETTINGS_CURRENCY_BUSINESS_LEVEL_ONLY,
  ErrorCode.CLIENT_SLUG_DUPLICATE,
  ErrorCode.CLIENT_SLUG_RESERVED,
  ErrorCode.CLIENT_SLUG_MALFORMED,
  ErrorCode.CLIENT_LOCATION_UNKNOWN,
  ErrorCode.CLIENT_CURRENCY_NOT_LEGAL_TENDER,
  ErrorCode.CLIENT_BUSINESS_LOCATION_OUTSIDE_COUNTRY,
  ErrorCode.CLIENT_STATUS_TRANSITION_FORBIDDEN,
  ErrorCode.CLIENT_CLOSED_NOT_EDITABLE,
  ErrorCode.USERS_LINK_UNUSABLE,
  ErrorCode.USERS_TEMPORARY_PASSWORD_STILL_VALID,
  ErrorCode.USERS_TEMPORARY_PASSWORD_RENEWAL_LIMIT_REACHED,
  ErrorCode.POINT_STATUS_TRANSITION_FORBIDDEN,
  ErrorCode.POINT_LOCATION_CURRENCY_MISMATCH,
  ErrorCode.POINT_CATALOG_NEW_POINT_CLOSED,
  ErrorCode.TENANTS_CLIENT_NOT_ESTABLISHED,
  ErrorCode.TENANTS_CLIENT_NOT_YET_ACTIVE,
  ErrorCode.TENANTS_CLIENT_FIRST_PASSWORD_REQUIRED,
  ErrorCode.TENANTS_CLIENT_SUSPENDED,
  ErrorCode.TENANTS_CLIENT_CLOSED,
  ErrorCode.AUTH_SIGN_IN_REFUSED,
  ErrorCode.SELF_REGISTRATION_CLOSED,
  ErrorCode.SELF_REGISTRATION_SOURCE_LIMIT,
  ErrorCode.SELF_REGISTRATION_DAILY_CAP,
  ErrorCode.GEO_PUBLIC_WRITES_SOURCE_LIMIT,
  ErrorCode.SUBSCRIPTIONS_LIMIT_REACHED,
  ErrorCode.STORAGE_LINK_INVALID,
  ErrorCode.STORAGE_LINK_EXPIRED,
  ErrorCode.STORAGE_FILE_GONE,
  ErrorCode.CATALOG_FILE_TOO_LARGE,
  ErrorCode.CATALOG_FILE_UNSUPPORTED_FORMAT,
  ErrorCode.CATALOG_FILE_UNREADABLE,
  ErrorCode.CATALOG_FILE_UNSAFE,
  ErrorCode.CATALOG_FILE_TOO_MANY_ROWS,
  ErrorCode.CATALOG_FILE_WRONG_CATALOG,
  ErrorCode.CATALOG_FILE_TEMPLATE_OUTDATED,
  ErrorCode.CATALOG_FILE_HEADERS_INVALID,
  ErrorCode.CATALOG_FILE_ROWS_INVALID,
  ErrorCode.CATALOG_FILE_BUSY,
]);

const CLIENT_DEFECT_CODES = new Set<string>([
  ErrorCode.REQUEST_METHOD_NOT_ALLOWED,
  ErrorCode.REQUEST_MEDIA_TYPE_NOT_SUPPORTED,
  ErrorCode.API_VERSION_MISSING,
  ErrorCode.API_VERSION_INVALID,
  ErrorCode.SCOPE_CALLER_SUPPLIED,
  ErrorCode.SCOPE_POINT_HEADER_INVALID,
]);

export function isValidationCode(code: string): boolean {
  return VALIDATION_CODES.has(code);
}

export function isDomainCode(code: string): boolean {
  return DOMAIN_CODES.has(code);
}

export function isClientDefectCode(code: string): boolean {
  return CLIENT_DEFECT_CODES.has(code);
}
