// App-level tokens (APP_BRAND, BRAND)
export * from './app.tokens';
export * from './shared/form-field.provider';

// Core — generated API client (providers, services, models, tokens, utils)
// Export under the `api` namespace to avoid top-level symbol collisions
export * as api from './core/api/generated';
export { provideDefaultClient } from './core/api/generated/providers';
export * from './core/api/point-finance';
export * from './core/api/business-registration';
export * from './core/api/geo';
export * from './core/api/restore-run';

// SSE
export * from './core/api/event-source';

// Core — health monitoring
export * from './core/health/health.model';
export * from './core/health/health.service';
export * from './core/health/health-poller.service';

// Core — error handling toolkit (typed ApiError, parser, resolver, notifications)
export * from './core/errors';

// Core — OIDC authentication (provider helper, service, interceptor, guards, screens)
export * from './core/auth';

// Core — HTTP interceptors
export * from './core/interceptors/accept-language.interceptor';
export * from './core/interceptors/error.interceptor';
export * from './core/interceptors/error.service';
export * from './core/interceptors/point.interceptor';

export * from './core/locale-redirect.service';

// Core — mappers
export * from './core/mappers';

// Core — domain models
export * from './core/models';

// Core — signal state stores
export * from './core/state/equipment-type.store';
export * from './core/state/equipment.store';
export * from './core/state/pricing-type.store';
export * from './core/state/tariff.store';
export * from './core/state/point-admin.store';
export * from './core/state/point-money-overview.store';
export * from './core/state/point-list-view.store';
export * from './core/state/point-positions.store';
export * from './core/state/point-money-refresh.facade';
export * from './core/state/staff-name.resolver';
export * from './core/state/customer-name.resolver';
export * from './core/state/point-movements.store';
export * from './core/state/point-results.store';
export * from './core/state/running-shift.store';
export * from './core/state/finance-receipt.store';
export * from './core/state/shift-closure.store';
export * from './core/state/current-point.store';
export * from './core/state/operating-scope.store';
export * from './core/state/lookup-initializer.facade';
export * from './core/state/customer.store';
export * from './core/state/customer-finance.store';
export * from './core/state/customer-rating.service';
export * from './core/state/customer-list.store';
export * from './core/state/equipment-search.store';
export * from './core/state/equipment-unit-options.store';
export * from './core/state/equipment-scan-resolver.service';
export * from './core/state/rental.store';
export * from './core/state/rental-store.token';
export * from './core/state/batch-rental-property.store';
export * from './core/state/rental-list.store';
export * from './core/state/rental-search.store';
export * from './core/state/rental-lookup.store';
export * from './core/state/rental-cost-calculation.store';
export * from './core/state/rental-pricing.store';
export * from './core/state/return-equipment-cost.store';
export * from './core/state/rental-transactions.store';
export * from './core/state/rental-detail-refresh.facade';
export * from './core/state/returnable-rental-lookup.store';
export * from './core/state/rental-validation.store';
export * from './core/state/user.store';
export * from './core/state/managed-user.store';
export * from './core/state/platform-manager.store';
export * from './core/state/client-registry.store';
export * from './core/state/own-business.store';
export * from './core/state/client-change-history.store';
export * from './core/state/own-business-history.store';
export * from './core/state/client-limits.store';
export * from './core/state/client-limit-history.store';
export * from './core/state/usage.store';
export * from './core/state/account-name.resolver';
export * from './core/state/client-rebuilds.store';
export * from './core/state/client-restore-runs.store';
export * from './core/state/client-exports.store';
export * from './core/state/stored-file-download.store';
export * from './core/state/analytics-rebuild-details.store';
export * from './core/state/usage-recounts.store';
export * from './core/state/usage-recount-details.store';
export * from './core/state/catalog-transfers.store';
export * from './core/state/client-figures.store';
export * from './core/state/client-notifications.store';
export * from './core/state/password-link.store';
export * from './core/state/temporary-password.store';
export * from './core/state/business-registration.store';
export * from './core/state/client-points.store';
export * from './core/state/business-settings.store';
export * from './core/state/business-currency.store';
export * from './core/state/business-setting-history.store';
export * from './core/state/setting-edit.store';
export * from './core/state/platform-settings.store';
export * from './core/state/platform-setting-changes.store';
export * from './core/state/geo-location-lookup.store';
export * from './core/state/profile.store';
export * from './core/state/time-travel.store';
export * from './core/state/time-travel-store.token';
export * from './core/state/time.store';
export * from './core/state/time-zone.store';
export * from './core/state/agreement-template.store';
export * from './core/state/agreement-signing.store';
export * from './core/state/rental-signature.store';
export * from './core/state/transaction-search.store';
export * from './core/state/transaction-details.store';
export * from './core/state/damage-report.store';
export * from './core/state/damage-report-detail.store';
export * from './core/state/damage-report-create.store';
export * from './core/state/revenue-report-source';
export * from './core/state/operator-revenue.source';
export * from './core/state/equipment-type-revenue.source';
export * from './core/state/equipment-unit-label.store';
export * from './core/state/equipment-unit-revenue.source';
export * from './core/state/point-revenue.source';
export * from './core/state/analytics-revenue.store';
export * from './core/state/analytics-tab';
export * from './core/state/customer-analytics.store';
export * from './core/state/customer-equipment-breakdown.store';

// Shared UI — components
export * from './shared/components/app-brand/app-brand.component';
export * from './shared/components/app-toolbar/app-toolbar.component';
export * from './shared/components/time-travel-display/time-travel-display.component';
export * from './shared/components/time-travel-dialog/time-travel-dialog.component';
export * from './shared/components/bottom-nav/bottom-nav.component';
export * from './shared/components/bottom-nav-item/bottom-nav-item.component';
export * from './shared/components/button/button.component';
export * from './shared/components/cancel-button/cancel-button.component';
export * from './shared/components/dashboard-card/dashboard-card.component';
export * from './shared/components/equipment-type-dropdown/equipment-type-dropdown.component';
export * from './shared/components/geo/country-autocomplete.component';
export * from './shared/components/geo/city-autocomplete.component';
export * from './shared/components/geo/time-zone-select.component';
export * from './shared/components/geo/geo-location-fields.component';
export * from './shared/components/geo/geo-location.form';
export * from './shared/forms/client-form';
export * from './shared/components/client-status-badge/client-status-badge.component';
export * from './shared/components/equipment-condition-filter/equipment-condition-filter.component';
export * from './shared/components/top-up-button/top-up-button.component';
export * from './shared/components/withdraw-button/withdraw-button.component';
export * from './shared/components/health-indicator/health-indicator.component';
export * from './shared/components/health-indicator/health-tooltip-line.component';
export * from './shared/components/health-indicator/health-tooltip-lines.builder';
export * from './shared/components/health-indicator/health-tooltip.component';
export * from './shared/components/logout-button/logout-button.component';
export * from './shared/components/page-header/page-header.component';
export * from './shared/components/segmented-tabs/segmented-tabs.component';
export * from './shared/components/paginator/paginator.component';
export * from './shared/components/user-avatar/user-avatar.component';
export * from './shared/components/account-phone-field/account-phone-field.component';
export * from './shared/components/profile-menu/profile-menu.component';
export * from './shared/components/point-switcher/point-switcher.component';
export * from './shared/components/profile-settings/profile-settings.component';
export * from './shared/components/profile-settings/profile-settings.routes';
export * from './shared/components/save-button/save-button.component';
export * from './shared/components/top-up-dialog/top-up-dialog.component';
export * from './shared/components/withdraw-dialog/withdraw-dialog.component';
export * from './shared/components/withdraw-dialog/max-amount.validator';
export * from './shared/components/temporary-password-dialog/temporary-password-dialog.component';
export * from './shared/components/confirm-dialog/confirm-dialog.component';
export * from './shared/components/client-export/client-export-status-badge.component';
export * from './shared/components/client-export/client-exports-panel.component';
export * from './shared/components/file-download/file-download-page.component';
export * from './shared/components/setting-dialog/setting-value-dialog.component';
export * from './shared/components/setting-dialog/date-pattern-legend.component';
export * from './shared/components/finance-confirm-dialog/finance-confirm-dialog.component';
export * from './shared/components/shell/shell.component';
export * from './shared/components/sidebar/sidebar.component';
export * from './shared/components/sidebar-nav-item/nav-item.model';
export * from './shared/components/sidebar-nav-item/sidebar-nav-item.component';
export * from './shared/components/payment-method/payment-method.component';
export * from './shared/components/toggle-button/toggle-button.component';
export * from './shared/components/customer/customer-view/customer-view.component';
export * from './shared/components/customer/customer-edit/customer-edit.component';
export * from './shared/components/customer/customer-create-dialog/customer-create-dialog.component';
export * from './shared/components/customer/customer-form.provider';
export * from './shared/components/customer/customer-rating-badge/customer-rating-badge.component';
export * from './shared/components/customer/customer-balance-pill/customer-balance-pill.component';
export * from './shared/components/customer/customer-comments-list/customer-comments-list.component';
export * from './shared/components/customer/customer-panel-header/customer-panel-header.component';
export * from './shared/components/customer/profile-page/customer-profile.routes';
export * from './shared/components/customer/profile-page/tabs/customer-rentals/customer-rental-list-item.component';
export * from './shared/components/qr-scanner/barcode-scanner.service';
export * from './shared/components/qr-scanner/qr-payload-parser';
export * from './shared/components/qr-scanner/qr-scanner.component';
export * from './shared/components/qr-scanner/qr-scan-dialog.component';
export * from './shared/components/signature-pad/signature-pad.component';
export * from './shared/components/transaction/transaction-list-item.component';
export * from './shared/components/transaction/transaction-details-view.component';
export * from './shared/components/transaction/transaction-entries-table.component';
export * from './shared/components/equipment-badge/equipment-badge.component';
export * from './shared/components/equipment-status-badge/equipment-status-badge.component';
export * from './shared/components/cost-breakdown/cost-breakdown.component';
export * from './shared/components/card-stack/card-stack.component';
export * from './shared/components/shift-breakdown/shift-breakdown.component';
export * from './shared/components/shift-count-form/shift-count-form.component';
export * from './shared/components/equipment-unit/equipment-unit-summary.component';
export * from './shared/components/equipment-unit/equipment-unit-details.component';
export * from './shared/components/equipment-unit/equipment-unit-card.component';
export * from './shared/components/penalty-status-badge/penalty-status-badge.component';
export * from './shared/components/damage-report/damage-report-list-item.component';
export * from './shared/components/damage-report/damage-report-detail.component';
export * from './shared/components/damage-report/damage-report.routes';
// Shared UI — constants
export * from './shared/constant/labels';
export * from './shared/constant/restore-step-texts';
export * from './shared/constant/breakdown-messages';
export * from './shared/constant/point-money-messages';
export * from './shared/constant/mobile-form-dialog.config';

// Shared UI — presentation/meta maps (rental + equipment-item status)
export * from './shared/components/rental-status-badge/rental-status-badge.component';
export * from './shared/components/rental-price-mode-badge/rental-price-mode-badge.component';
export * from './shared/components/rental-period-section/rental-period-section.component';
export * from './shared/components/rental-agreement-download/rental-agreement-download.component';
export * from './shared/components/collapsible-section/collapsible-section.component';
export * from './shared/components/customer/customer-ref/customer-ref.component';
export * from './shared/rental-status.meta';
export * from './shared/transaction.meta';
export * from './shared/point-money.meta';
export * from './shared/revenue.meta';
export * from './shared/penalty-status.meta';
export * from './shared/business-setting.meta';

// Shared UI — pipes
export * from './shared/pipes/truncate.pipe';
export * from './shared/pipes/money.pipe';
export * from './shared/pipes/fixed-money.pipe';
export * from './shared/pipes/local-timestamp.pipe';
export * from './shared/pipes/zoned-time.formatter';
export * from './shared/pipes/short-id.pipe';
export * from './shared/pipes/duration.pipe';
export * from './shared/pipes/duration-formatter';
export * from './shared/pipes/price-prefix.pipe';
export * from './shared/pipes/file-size.pipe';
export * from './shared/pipes/value-change.pipe';
export * from './shared/directives/phone-characters-only.directive';
export * from './shared/directives/max-decimals.directive';

// Shared UI — utilities
export * from './shared/utils/date.util';
export * from './shared/utils/time-zone.util';
export * from './shared/client-change.meta';
export * from './shared/utils/business-period.util';
export * from './shared/utils/point-period.rule';
export * from './shared/utils/point-money-action-availability';
export * from './shared/utils/idempotent-attempt';
export * from './shared/utils/point-money-error.classifier';
export * from './shared/utils/shift-difference';
export * from './shared/utils/shift-closure-presentation';
export * from './shared/utils/deployed-path';
export * from './shared/utils/limit-format.util';
export * from './shared/utils/tenant-base';
export * from './shared/utils/user-initials.util';
export * from './shared/utils/geo-location.util';
export * from './shared/utils/revenue-bucket-label.util';
export * from './shared/utils/return-point.util';

// Shared UI — validators
export * from './shared/validators/form-error-messages';
export * from './shared/validators/slug-validators';
export * from './shared/validators/phone-validators';
export * from './shared/validators/phone-error';
export * from './shared/validators/date-validators';
export * from './shared/validators/number-validators';
export * from './shared/validators/amount-validators';
export * from './shared/validators/business-setting-validators';

export * from './environments/environment';
