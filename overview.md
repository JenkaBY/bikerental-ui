# bikerental-ui — Angular 22 multi-project Point-of-Sale workspace for bike rental shops: public gateway, admin back office, operator PWA and platform administration

## Summary

- Four independently deployable browser SPAs (`gateway`, `admin`, `operator`, `platform`) plus one shared Angular library (`shared`) in a single Angular 22 workspace; no SSR, no NgModules, no NgRx.
- `gateway` is the public index page at the site root; `admin` is a desktop-first CRUD/analytics back office; `operator` is a mobile-first PWA driving the rental lifecycle (create → sign → active → return); `platform` is a desktop-first console for the `PLATFORM_MANAGER` role (clients, limits, exports, restores, recounts, settings) plus public business sign-up.
- Every runtime component talks to one Spring Boot backend over HTTP through an `ng-openapi`-generated client in `projects/shared/src/core/api/generated/`; there is no local database. Hand-written `HttpClient` calls exist only in `HealthService`, `CatalogFileDownloadService` and `RestoreRunService`.
- State lives in class-based signal stores under `projects/shared/src/core/state/` — global lookups are `providedIn: 'root'`, feature stores are provided on the parent page component so sibling children share one instance.
- Cross-cutting concerns are shared-library singletons: OIDC auth (`angular-auth-oidc-client`), RFC 7807 error parsing/notification, `Accept-Language` and `X-Point-Slug` headers, backend health polling, SSE-driven time travel, and `$localize` i18n in `en-US` (source) + `ru`.

---

## Projects and Folder Map

- PATH: `projects/gateway/`
  PURPOSE: Public index page that leads to a business's admin or operator; no auth, no store, no service worker
  ENTRY_FILES: `projects/gateway/src/main.ts`, `projects/gateway/src/app/app.config.ts`, `projects/gateway/src/app/app.routes.ts`, `projects/gateway/src/index.html`

- PATH: `projects/admin/`
  PURPOSE: Desktop-first back office — equipment, equipment types, tariffs, agreement templates, customers, rentals, transactions, damage reports, users, rental points (registry + status lifecycle), business settings (change/reset at business and per-point level, country/city/time zone, change history), revenue/customer analytics, point money and shift closure, catalogue spreadsheet import/export, data exports, subscription usage
  ENTRY_FILES: `projects/admin/src/main.ts`, `projects/admin/src/app/app.config.ts`, `projects/admin/src/app/app.routes.ts`, `projects/admin/src/index.html`

- PATH: `projects/operator/`
  PURPOSE: Mobile-first installable PWA — rental creation wizard, agreement signing, active-rental dashboard, QR-scan equipment return, damage reporting, cash operations and shift closure, toolbar rental-point switcher (or "no working point assigned" chip)
  ENTRY_FILES: `projects/operator/src/main.ts`, `projects/operator/src/app/app.config.ts`, `projects/operator/src/app/app.routes.ts`, `projects/operator/src/index.html`
  PWA_FILES: `projects/operator/ngsw-config.json`, `projects/operator/public/manifest.webmanifest`, `projects/operator/public/icons/`, `projects/operator/src/app/core/pwa-update.service.ts`

- PATH: `projects/platform/`
  PURPOSE: Desktop-first SPA for the `PLATFORM_MANAGER` role — platform managers, client registry with limits, figures, exports, rebuilds and restore runbook, usage recounts, catalogue transfer history, platform settings; public pages for business sign-up, password links and signed-out notices
  ENTRY_FILES: `projects/platform/src/main.ts`, `projects/platform/src/app/app.config.ts`, `projects/platform/src/app/app.routes.ts`, `projects/platform/src/index.html`

- PATH: `projects/shared/`
  PURPOSE: Angular library consumed by all four SPAs via the `@bikerental/shared` barrel
  ENTRY_FILES: `projects/shared/src/public-api.ts`, `projects/shared/src/app.tokens.ts`

- PATH: `projects/shared/src/core/api/generated/`
  PURPOSE: `ng-openapi` output — raw request/response interfaces, one service per backend tag, base-path tokens, `provideDefaultClient()`; never edited by hand, excluded from lint and coverage
  ENTRY_FILES: `services/index.ts`, `models/index.ts`, `providers.ts`, `tokens/index.ts`, `utils/base-interceptor.ts`

- PATH: `projects/shared/src/core/api/event-source/`
  PURPOSE: Server-Sent Events abstraction (`SSE_PROVIDER` token + `SseService`) used by time travel
  ENTRY_FILES: `sse-provider.token.ts`, `sse-provider.service.ts`

- PATH: `projects/shared/src/core/api/geo/`, `projects/shared/src/core/api/point-finance/`, `projects/shared/src/core/api/restore-run/`
  PURPOSE: Wrapper services over the generated client — geography, rental point money, client restore runs
  ENTRY_FILES: `projects/shared/src/core/api/geo/geo.service.ts`, `projects/shared/src/core/api/geo/public-geo.service.ts`, `projects/shared/src/core/api/point-finance/point-finance.service.ts`, `projects/shared/src/core/api/restore-run/restore-run.service.ts`

- PATH: `projects/shared/src/core/auth/`
  PURPOSE: OIDC wiring, bearer-token interceptor, route guards, password-policy validators, forbidden/change-password/signed-out screens, dev auto-login
  ENTRY_FILES: `auth.config.ts`, `auth.service.ts`, `auth.interceptor.ts`, `auth.guard.ts`, `admin.guard.ts`, `operator.guard.ts`, `platform-manager.guard.ts`, `must-change-password.guard.ts`, `business-activation.service.ts`, `session-data-loader.token.ts`, `customer-profile.guard.ts`, `session-end-reason.store.ts`, `signed-out.component.ts`, `index.ts`

- PATH: `projects/shared/src/core/errors/`
  PURPOSE: RFC 7807 `ProblemDetail` → typed `ApiError`, localized message catalog keyed by backend error code, snackbar facade, form server-error binding, suppression context token
  ENTRY_FILES: `api-error.parser.ts`, `api-error.model.ts`, `error-code.ts`, `error-messages.ts`, `error-message.resolver.ts`, `notification.service.ts`, `rental-action-error.notifier.ts`, `server-errors.util.ts`, `http-error-context.ts`, `blob-error.util.ts`, `index.ts`

- PATH: `projects/shared/src/core/interceptors/`
  PURPOSE: Global error interception + last-error signal, `Accept-Language` header, `X-Point-Slug` header (operator only)
  ENTRY_FILES: `error.interceptor.ts`, `error.service.ts`, `accept-language.interceptor.ts`, `point.interceptor.ts`

- PATH: `projects/shared/src/core/health/`
  PURPOSE: Actuator health/info polling exposed as signals
  ENTRY_FILES: `health.service.ts`, `health-poller.service.ts`, `health.model.ts`

- PATH: `projects/shared/src/core/mappers/`
  PURPOSE: Static converter classes `XyzMapper.fromResponse()` / `.toRequest()` between generated API shapes and UI domain models
  ENTRY_FILES: `index.ts` (43 mapper modules)

- PATH: `projects/shared/src/core/models/`
  PURPOSE: UI domain interfaces — the only types components and dialogs import
  ENTRY_FILES: `index.ts` (42 model modules)

- PATH: `projects/shared/src/core/state/`
  PURPOSE: Signal stores, derived/validation stores, refresh facades, revenue report sources, DI tokens
  ENTRY_FILES: `projects/shared/src/public-api.ts` (exports the 94 store/service/token modules)

- PATH: `projects/shared/src/shared/components/`
  PURPOSE: Reusable standalone UI — layout shells, page primitives, badges, dialogs, customer profile routes, damage-report routes, profile-settings routes, QR scanner, signature pad
  ENTRY_FILES: `shell/`, `sidebar/`, `app-toolbar/`, `page-header/`, `segmented-tabs/`, `customer/profile-page/customer-profile.routes.ts`, `damage-report/damage-report.routes.ts`, `profile-settings/profile-settings.routes.ts`

- PATH: `projects/shared/src/shared/constant/`, `projects/shared/src/shared/validators/`, `projects/shared/src/shared/pipes/`, `projects/shared/src/shared/directives/`, `projects/shared/src/shared/utils/`
  PURPOSE: `$localize` label catalogs, reactive-form validators + messages, display pipes, input-masking directives, deployed-URL/date/money helpers
  ENTRY_FILES: `constant/labels.ts`, `validators/form-error-messages.ts`, `utils/deployed-path.ts`

- PATH: `projects/shared/src/environments/`
  PURPOSE: Build-time configuration swapped by `fileReplacements`
  ENTRY_FILES: `environment.ts`, `environment.prod.ts`, `environment.dev.ts`, `environment.lan.ts`

- PATH: `projects/shared/src/locale/`
  PURPOSE: The workspace's only locale directory — `messages.xlf` (generated English source) and `messages.ru.xlf` (hand-maintained Russian)
  ENTRY_FILES: `messages.xlf`, `messages.ru.xlf`

- PATH: `projects/shared/config/`
  PURPOSE: `ng-openapi` generator configuration
  ENTRY_FILES: `openapi.config.ts`

- PATH: `scripts/`
  PURPOSE: Build-pipeline node scripts — app/locale registry, Caddy routing generation, XLF merge, Russian translation check, dev sign-in helper, service-worker hash verification
  ENTRY_FILES: `apps.mjs`, `gen-ui-config.mjs`, `merge-xlf.mjs`, `check-ru-translations.mjs`, `dev-auth.mjs`, `verify-ngsw-integrity.mjs`

- PATH: `docker/`
  PURPOSE: Production container image (Caddy serving the pre-built tree)
  ENTRY_FILES: `Dockerfile`, `Caddyfile.generated` (generated at build time)

- PATH: `.github/workflows/`
  PURPOSE: CI/CD — lint, type-check, test, build, GHCR image publish and dispatch; separate manual GitHub Pages deploy; image retention
  ENTRY_FILES: `build-and-deploy.yml`, `deploy-pages.yml`, `ghcr-cleanup.yml`

- PATH: `requirements/`
  PURPOSE: Spec-Driven Development artifacts (`fr.md`, `design.md`, `task-*.md`, `checklist.md`) per requirement
  ENTRY_FILES: NONE

---

## Components

### Application roots and layouts

COMPONENT_NAME: GatewayApp
TYPE: Gateway
PURPOSE: Root component of the gateway SPA.
RESPONSIBILITIES:
  - Render the router outlet for the single home route.
SOURCE: `projects/gateway/src/app/app.ts`
CALLS:
  - HomeComponent — rendered through the router outlet.
CALLED_BY:
  - `projects/gateway/src/main.ts`

COMPONENT_NAME: HomeComponent
TYPE: Gateway
PURPOSE: Locale-aware application chooser: takes a business slug and hard-navigates to that business's admin or operator SPA (`/{slug}/admin`, `/{slug}/operator`), or to the platform SPA.
RESPONSIBILITIES:
  - Read `document.baseURI` and `LOCALE_ID` to derive the deployed URL prefix.
  - Validate the typed slug (lowercased, `[a-z0-9_-]{1,50}`); admin/operator cards stay disabled until it is valid.
  - Build the target URL from `environment.adminAddressTemplate` / `operatorAddressTemplate` when set, otherwise with `DeployedPath.fromBase().withApp().withSlug().withLocale()`; no API call.
  - Navigate by assigning `document.location.href` (cross-SPA hop, not Angular routing).
SOURCE: `projects/gateway/src/app/features/home/home.component.ts`
CALLS:
  - DeployedPath — build the prefix/app/locale URL without guessing segments.
  - localeSegment — map the Angular locale code to a URL segment.
  - DashboardCardComponent — render the two application cards.
CALLED_BY:
  - GatewayApp
  - GatewayRoutes

COMPONENT_NAME: AdminApp
TYPE: Gateway
PURPOSE: Root component of the admin SPA.
RESPONSIBILITIES:
  - Render the router outlet.
SOURCE: `projects/admin/src/app/app.ts`
CALLS:
  - AdminLayoutComponent — rendered for every guarded route.
CALLED_BY:
  - `projects/admin/src/main.ts`

COMPONENT_NAME: AdminLayoutComponent
TYPE: Gateway
PURPOSE: Authenticated admin shell hosting sidenav navigation, toolbar and the feature router outlet.
RESPONSIBILITIES:
  - Declare the admin navigation items and brand.
  - Expose logout to the toolbar.
SOURCE: `projects/admin/src/app/layout/admin-layout.component.ts`
CALLS:
  - AuthService — `logout()`.
  - ShellComponent — layout with sidenav and toolbar.
  - HealthIndicatorComponent — backend status pill.
  - ProfileMenuComponent — avatar menu and settings link.
CALLED_BY:
  - AdminApp
  - AdminRoutes

COMPONENT_NAME: OperatorApp
TYPE: Gateway
PURPOSE: Root component of the operator SPA.
RESPONSIBILITIES:
  - Render the router outlet.
SOURCE: `projects/operator/src/app/app.ts`
CALLS:
  - OperatorLayoutComponent — rendered for every guarded route.
CALLED_BY:
  - `projects/operator/src/main.ts`

COMPONENT_NAME: OperatorLayoutComponent
TYPE: Gateway
PURPOSE: Authenticated operator shell with top toolbar and bottom tab navigation.
RESPONSIBILITIES:
  - Declare the bottom navigation items (`rentals`, `rentals/new`, `return`, `cash` with the `point_of_sale` icon).
  - Expose logout to the toolbar.
  - Hide the bottom navigation when the deepest activated route has `data.fullScreen === true` (evaluated after every `NavigationEnd`); the toolbar and point switcher stay.
SOURCE: `projects/operator/src/app/layout/operator-layout.component.ts`
CALLS:
  - AuthService — `logout()`.
  - AppToolbarComponent — title bar, time-travel display, logout.
  - BottomNavComponent — mobile tab bar.
  - HealthIndicatorComponent — backend status pill.
  - ProfileMenuComponent — avatar menu and settings link.
  - PointSwitcherComponent — rendered in the template
  - UserStore — `currentUser`
  - CurrentPointStore — `points`, `current`, `canSwitch`, `select`
  - OperatingScopeStore — `notEstablished`
  - PointSwitchRefreshService — `epoch`, `refresh`
CALLED_BY:
  - OperatorApp
  - OperatorRoutes

COMPONENT_NAME: PlatformLayoutComponent
TYPE: Gateway
PURPOSE: Authenticated platform shell hosting sidenav navigation, toolbar and the feature outlet.
RESPONSIBILITIES:
  - Declare the navigation items and brand.
  - Sign out.
SOURCE: `projects/platform/src/app/layout/platform-layout.component.ts`
CALLS:
  - ShellComponent — rendered in the template
  - HealthIndicatorComponent — rendered in the template
  - ProfileMenuComponent — rendered in the template
  - AuthService — `logout`
CALLED_BY:
  - PlatformApp
  - PlatformRoutes

COMPONENT_NAME: PlatformApp
TYPE: Gateway
PURPOSE: Root component of the platform SPA.
RESPONSIBILITIES:
  - Render the router outlet.
SOURCE: `projects/platform/src/app/app.ts`
CALLS:
  - PlatformLayoutComponent — rendered through the router outlet
CALLED_BY:
  - `projects/platform/src/main.ts`

### Generated API clients

COMPONENT_NAME: AgreementsService
TYPE: API
PURPOSE: Generated client for agreement endpoints — templates, PDF preview, rental agreement, signing, signature download.
RESPONSIBILITIES:
  - Issue typed HTTP requests against agreement endpoints.
SOURCE: `projects/shared/src/core/api/generated/services/agreements.service.ts`
CALLS:
  - HttpClient — transport.
CALLED_BY:
  - AgreementSigningStore
  - AgreementTemplateStore
  - RentalSignatureStore

COMPONENT_NAME: AnalyticsService
TYPE: API
PURPOSE: Generated client for analytics endpoints — operator/equipment/point revenue (optional `pointSlug` filter), customer summary, ranked customers, equipment breakdown.
RESPONSIBILITIES:
  - Issue typed HTTP requests against analytics endpoints.
SOURCE: `projects/shared/src/core/api/generated/services/analytics.service.ts`
CALLS:
  - HttpClient — transport.
CALLED_BY:
  - AnalyticsRebuildDetailsStore
  - ClientFiguresStore
  - ClientRebuildsStore
  - CustomerAnalyticsStore
  - CustomerEquipmentBreakdownStore
  - EquipmentTypeRevenueSource
  - EquipmentUnitRevenueSource
  - OperatorRevenueSource
  - PointRevenueSource

COMPONENT_NAME: BusinessSettingsService
TYPE: API
PURPOSE: Generated client for business settings — list the catalogue (`GET /api/business-settings`), change a value (`PUT /{key}`), reset to the installation default (`POST /{key}/resets`), page the change history (`GET /changes`).
RESPONSIBILITIES:
  - Issue typed HTTP requests against business-settings endpoints. The spec types the list and history responses as a single object; `BusinessSettingsStore` / `BusinessSettingHistoryStore` re-type them as an array and a page envelope.
SOURCE: `projects/shared/src/core/api/generated/services/businessSettings.service.ts`
CALLS:
  - HttpClient — transport.
CALLED_BY:
  - BusinessCurrencyStore
  - BusinessSettingHistoryStore
  - BusinessSettingsStore
  - PlatformSettingChangesStore
  - PlatformSettingsStore

COMPONENT_NAME: CustomersService
TYPE: API
PURPOSE: Generated client for customer endpoints — search by phone, get by id, batch fetch, create, update.
RESPONSIBILITIES:
  - Issue typed HTTP requests against customer endpoints.
SOURCE: `projects/shared/src/core/api/generated/services/customers.service.ts`
CALLS:
  - HttpClient — transport.
CALLED_BY:
  - BatchRentalPropertyStore
  - CustomerAnalyticsStore
  - CustomerEquipmentBreakdownStore
  - CustomerListStore
  - CustomerNameResolver
  - CustomerStore
  - DamageReportStore
  - RentalListStore
  - RentalSearchStore
  - RentalStore
  - TransactionDetailsStore
  - TransactionSearchStore

COMPONENT_NAME: EquipmentsCatalogueService
TYPE: API
PURPOSE: Generated client for the equipment catalogue — paged search, batch fetch, create, update.
RESPONSIBILITIES:
  - Issue typed HTTP requests against equipment endpoints.
SOURCE: `projects/shared/src/core/api/generated/services/equipmentsCatalogue.service.ts`
CALLS:
  - HttpClient — transport.
CALLED_BY:
  - BatchRentalPropertyStore
  - DamageReportDetailStore
  - EquipmentStore
  - EquipmentUnitLabelStore
  - EquipmentUnitOptionsStore
  - RentalListStore
  - RentalSearchStore

COMPONENT_NAME: EquipmentTypesService
TYPE: API
PURPOSE: Generated client for equipment-type CRUD.
RESPONSIBILITIES:
  - Issue typed HTTP requests against equipment-type endpoints.
SOURCE: `projects/shared/src/core/api/generated/services/equipmentTypes.service.ts`
CALLS:
  - HttpClient — transport.
CALLED_BY:
  - EquipmentTypeStore

COMPONENT_NAME: FinanceService
TYPE: API
PURPOSE: Generated client for balances, deposits, withdrawals, transaction history, transaction search and details.
RESPONSIBILITIES:
  - Issue typed HTTP requests against finance endpoints.
SOURCE: `projects/shared/src/core/api/generated/services/finance.service.ts`
CALLS:
  - HttpClient — transport.
CALLED_BY:
  - CustomerFinanceStore
  - HttpPointLedgerReader
  - PointFinanceService
  - RentalTransactionsStore
  - ReturnEquipmentCostStore
  - TransactionDetailsStore
  - TransactionSearchStore

COMPONENT_NAME: IdentityService
TYPE: API
PURPOSE: Generated client for identity endpoints exposed by the backend.
RESPONSIBILITIES:
  - Issue typed HTTP requests against identity endpoints.
SOURCE: `projects/shared/src/core/api/generated/services/identity.service.ts`
CALLS:
  - HttpClient — transport.
CALLED_BY:
  - NONE

COMPONENT_NAME: MaintenanceService
TYPE: API
PURPOSE: Generated client for damage reports and penalties.
RESPONSIBILITIES:
  - Issue typed HTTP requests against maintenance endpoints.
SOURCE: `projects/shared/src/core/api/generated/services/maintenance.service.ts`
CALLS:
  - HttpClient — transport.
CALLED_BY:
  - DamageReportCreateStore
  - DamageReportDetailStore
  - DamageReportStore

COMPONENT_NAME: RentalsService
TYPE: API
PURPOSE: Generated client for the rental lifecycle — search, detail, create, equipment add/return, return lookup at any point (`getReturnableRentals`), pricing update, cancel, debt write-off, available equipment.
RESPONSIBILITIES:
  - Issue typed HTTP requests against rental endpoints.
SOURCE: `projects/shared/src/core/api/generated/services/rentals.service.ts`
CALLS:
  - HttpClient — transport.
CALLED_BY:
  - EquipmentScanResolverService
  - EquipmentSearchStore
  - RentalListStore
  - RentalLookupStore
  - RentalSearchStore
  - RentalStore
  - ReturnableRentalLookupStore

COMPONENT_NAME: TariffsService
TYPE: API
PURPOSE: Generated client for tariffs, pricing types, cost calculation and cost quotes.
RESPONSIBILITIES:
  - Issue typed HTTP requests against tariff endpoints.
SOURCE: `projects/shared/src/core/api/generated/services/tariffs.service.ts`
CALLS:
  - HttpClient — transport.
CALLED_BY:
  - PricingTypeStore
  - TariffStore

COMPONENT_NAME: TimeTravelControllerService
TYPE: API
PURPOSE: Generated client for the development time-travel endpoints.
RESPONSIBILITIES:
  - Set and reset the simulated server clock.
SOURCE: `projects/shared/src/core/api/generated/services/timeTravelController.service.ts`
CALLS:
  - HttpClient — transport.
CALLED_BY:
  - TimeTravelStore

COMPONENT_NAME: RentalPointsService
TYPE: API
PURPOSE: Generated client for the rental point registry (register, update, change status, search, get). A point carries `geoLocationId` + its own IANA `timeZone` (both `null` until the owner fills them) instead of an address; names come from `GeoService`.
RESPONSIBILITIES:
  - Issue typed HTTP requests against `/api/points` endpoints.
SOURCE: `projects/shared/src/core/api/generated/services/rentalPoints.service.ts`
CALLS:
  - HttpClient — transport.
CALLED_BY:
  - CurrentPointStore
  - PointAdminStore

COMPONENT_NAME: GeoService
TYPE: API
PURPOSE: Domain-typed wrapper over the generated `GeographyService` (`/api/geo/*`): country, city and time-zone search for the location pickers, location reads and location creation.
RESPONSIBILITIES:
  - `countries(query)`, `cities(code, query)` (page 0, size 20, server order kept), `countryTimeZones(code)` (only the zones of that country, its default zone first).
  - `location(id)` and `locations(ids)` (batch `?ids=`, split into chunks of 100).
  - `saveLocation(write)`: create a typed, unlisted city first (`POST /countries/{code}/cities`), then `POST /locations`; any failure is rethrown as `GeoLocationSaveError` so forms can bind it to the location fields. A location is immutable — a changed address is a new location.
  - Names follow `Accept-Language` (set by the shared accept-language interceptor).
SOURCE: `projects/shared/src/core/api/geo/geo.service.ts`
CALLS:
  - GeographyService — `listPublicCountryCurrencies`, `getLocation`, `getLocations`, `searchCountries`, `searchCities`, `listCountryTimeZones`, …
  - GeoMapper — `countryFromResponse`, `cityFromResponse`, `countryTimeZoneFromResponse`, `locationFromResponse`, `toLocationRequest`
  - GeoLocationSaveError — instantiated
CALLED_BY:
  - CityAutocompleteComponent
  - ClientFormDialogComponent
  - RegistrationFormComponent
  - ClientRegistryStore
  - CountryAutocompleteComponent
  - GeoLocationLookupStore
  - OwnBusinessStore
  - PointAdminStore
  - PublicGeoService
  - TimeZoneSelectComponent

COMPONENT_NAME: GeoLocationLookupStore
TYPE: Store
PURPOSE: Root cache of geo locations by id, filled by one batch request per page (points list, settings list, settings history).
RESPONSIBILITIES:
  - `ensure(ids)` fetches only unknown ids; ids the batch skipped are remembered as missing.
  - `describe(value)` renders "street, city – region, country", `#id` while loading, "Unknown location #id" when missing, `—` for `null`.
SOURCE: `projects/shared/src/core/state/geo-location-lookup.store.ts`
CALLS:
  - GeoService — `locations()`.
CALLED_BY:
  - BusinessEditDialogComponent
  - BusinessHistoryComponent
  - BusinessProfileComponent
  - ClientDetailsComponent
  - ClientFormDialogComponent
  - ClientOverviewComponent
  - ClientPointsComponent
  - ClientPointsStore
  - ClientRegistryStore
  - OwnBusinessStore
  - PointAdminStore

COMPONENT_NAME: PointFinanceService
TYPE: API
PURPOSE: Single domain-typed entry point to point-finance reads (positions overview, period results); money commands: cash collection and terminal settlement.
RESPONSIBILITIES:
  - Expose `getPositions()`, `getResults(period, pointSlug | null)` and `getMovements(query)` (page size clamped to 100) with domain models only.
  - Delegate the FIN-002 FR-08 reads to the `POINT_LEDGER_READER` token (`HttpPointLedgerReader`); the `UnavailablePointLedgerReader` placeholder (fails with `PointLedgerUnavailableError`, one warning toast via `PointLedgerUnavailableNotifier`) stays available for environments without the endpoints.
  - Expose `getCurrentShift(pointSlug | null)` over `GET /api/finance/shifts/current` (admin names the point via `X-Point-Slug`, `null` = operator via the point interceptor); HTTP 404 = no running shift → `null`, request sent with `suppressErrorNotification`.
  - Expose `recordCollection(write, pointSlug | null)` over `POST /api/finance/collections` (admin names the point via `X-Point-Slug` with `SKIP_POINT_SCOPE`, `null` = operator via the point interceptor); always `suppressErrorNotification`, the caller owns error copy.
  - `recordSettlement(write, pointSlug | null)` over `POST /api/finance/terminal-settlements` (admin only; `X-Point-Slug` with `SKIP_POINT_SCOPE`, `suppressErrorNotification`, date sent as `yyyy-MM-dd` `statementDate`); maps via `PointFinanceMapper.settlementToRequest` / `settlementFromResponse`.
  - `closeShift(write, pointSlug | null)` -> `POST /api/finance/shifts/current/closures` (explicit `X-Point-Slug` when the slug is non-null, `suppressErrorNotification()`).
SOURCE: `projects/shared/src/core/api/point-finance/point-finance.service.ts`
CALLS:
  - PointLedgerReader — `positions()`, `results()`, `movements()`.
  - FinanceService — `getRunningShift()`, `recordCollection()`, `recordTerminalSettlement()`.
  - PointFinanceMapper — `runningShiftFromResponse`, `collectionToRequest`, `collectionFromResponse`, `settlementToRequest`, `settlementFromResponse`, `closureToRequest`, …
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - OperatorCollectionStore
  - PointMoneyMoveStore
  - PointMoneyOverviewStore
  - PointMovementsStore
  - PointPositionsStore
  - PointResultsStore
  - RunningShiftStore
  - ShiftClosureStore

COMPONENT_NAME: PointLedgerReader
TYPE: API
PURPOSE: Swappable reader for `GET /api/finance/points/positions`, `/points/results` and `/points/{pointSlug}/positions/{position}/movements` (FIN-002 FR-08, bike-rental PR 325/327, admin only).
RESPONSIBILITIES:
  - Provide the domain-typed read contract behind the `POINT_LEDGER_READER` injection token (root factory).
  - `HttpPointLedgerReader` calls the generated `FinanceService` with the `SKIP_POINT_SCOPE` context token (no `X-Point-Slug`) and maps via `PointFinanceMapper`; `results(period, null)` reads the business totals, `results(period, slug)` one point's figures.
SOURCE: `projects/shared/src/core/api/point-finance/point-ledger.reader.ts`, `projects/shared/src/core/api/point-finance/http-point-ledger.reader.ts`, `projects/shared/src/core/api/point-finance/unavailable-point-ledger.reader.ts`
CALLS:
  - HttpPointLedgerReader — default implementation of the token
CALLED_BY:
  - PointFinanceService

COMPONENT_NAME: UsersService
TYPE: API
PURPOSE: Generated client for user administration, current-user profile, settings and password change.
RESPONSIBILITIES:
  - Issue typed HTTP requests against user endpoints.
SOURCE: `projects/shared/src/core/api/generated/services/users.service.ts`
CALLS:
  - HttpClient — transport.
CALLED_BY:
  - AccountNameResolver
  - AuthService
  - BusinessSettingHistoryStore
  - ChangePasswordComponent
  - ManagedUserStore
  - OwnBusinessHistoryStore
  - PasswordLinkStore
  - ProfileStore
  - TemporaryPasswordStore
  - TransactionDetailsStore

COMPONENT_NAME: DefaultBaseInterceptor
TYPE: Utility
PURPOSE: Generated class interceptor that prefixes the configured base path onto generated-client requests.
RESPONSIBILITIES:
  - Resolve `BASE_PATH_DEFAULT` and rewrite outgoing request URLs.
SOURCE: `projects/shared/src/core/api/generated/utils/base-interceptor.ts`
CALLS:
  - NONE
CALLED_BY:
  - provideDefaultClient

COMPONENT_NAME: ClientExportsService
TYPE: API
PURPOSE: Generated client for client data exports, for the own business and for the platform.
RESPONSIBILITIES:
  - Issue typed HTTP requests to list, request and read exports.
SOURCE: `projects/shared/src/core/api/generated/services/clientExports.service.ts`
CALLS:
  - HttpClient — transport.
CALLED_BY:
  - ClientExportsStore

COMPONENT_NAME: ClientsService
TYPE: API
PURPOSE: Generated client for the client registry, own business profile, sign-up, slug checks, status, points, notifications, change history, restore runs and catalogue transfers.
RESPONSIBILITIES:
  - Issue typed HTTP requests against client endpoints.
SOURCE: `projects/shared/src/core/api/generated/services/clients.service.ts`
CALLS:
  - HttpClient — transport.
CALLED_BY:
  - BusinessActivationService
  - PlatformBusinessRegistrationApi
  - PublicBusinessRegistrationApi
  - CatalogTransfersStore
  - ClientChangeHistoryStore
  - ClientNotificationsStore
  - ClientPointsStore
  - ClientRegistryStore
  - OwnBusinessHistoryStore
  - OwnBusinessStore

COMPONENT_NAME: GeographyService
TYPE: API
PURPOSE: Generated client for countries, cities, time zones, currencies and locations, with public variants for sign-up.
RESPONSIBILITIES:
  - Issue typed HTTP requests against geography endpoints.
SOURCE: `projects/shared/src/core/api/generated/services/geography.service.ts`
CALLS:
  - HttpClient — transport.
CALLED_BY:
  - GeoService

COMPONENT_NAME: PlatformManagersService
TYPE: API
PURPOSE: Generated client for platform manager accounts.
RESPONSIBILITIES:
  - Issue typed HTTP requests to list, create and deactivate managers.
SOURCE: `projects/shared/src/core/api/generated/services/platformManagers.service.ts`
CALLS:
  - HttpClient — transport.
CALLED_BY:
  - AccountNameResolver
  - PlatformManagerStore
  - PlatformSettingChangesStore

COMPONENT_NAME: StoredFilesService
TYPE: API
PURPOSE: Generated client for stored file downloads by token.
RESPONSIBILITIES:
  - Describe a download and fetch the file.
SOURCE: `projects/shared/src/core/api/generated/services/storedFiles.service.ts`
CALLS:
  - HttpClient — transport.
CALLED_BY:
  - StoredFileDownloadStore

COMPONENT_NAME: SubscriptionLimitsService
TYPE: API
PURPOSE: Generated client for subscription limits, usage and usage recounts.
RESPONSIBILITIES:
  - Issue typed HTTP requests against limit, usage and recount endpoints.
SOURCE: `projects/shared/src/core/api/generated/services/subscriptionLimits.service.ts`
CALLS:
  - HttpClient — transport.
CALLED_BY:
  - ClientLimitHistoryStore
  - ClientLimitsStore
  - UsageRecountDetailsStore
  - UsageRecountsStore
  - UsageStore

### Cross-cutting services — auth, errors, health, SSE

COMPONENT_NAME: AuthService
TYPE: Service
PURPOSE: OIDC session facade exposing authentication state, roles and the current user as signals.
RESPONSIBILITIES:
  - Run `checkAuth()` at startup and expose `isAuthenticated`, `roles`, `uid`, `isAdmin`, `isOperator`, `isPlatformManager`, `mustChangePassword`.
  - Decode access-token claims via `readAccessTokenClaims`.
  - Load the current user profile into `UserStore` on login and clear it on logout.
  - Start login/logout redirects and token refresh.
SOURCE: `projects/shared/src/core/auth/auth.service.ts`
CALLS:
  - OidcSecurityService — authorization, token access, logoff.
  - UsersService — fetch the current user profile.
  - UserStore — `setUser()` / `clearUser()`.
  - Router — redirect after authentication events.
  - SessionEndReasonStore — `record`, `clear`, `hasReason`
  - UserProfileMapper — `fromResponse`
  - UserSettingsMapper — `fromUserResponse`
CALLED_BY:
  - AdminAppConfig
  - adminGuard
  - AdminLayoutComponent
  - apiAuthInterceptor
  - authGuard
  - BusinessActivationService
  - ChangePasswordComponent
  - customerProfileGuard
  - errorInterceptor
  - ForbiddenComponent
  - ManagersListComponent
  - mustChangePasswordGuard
  - OperatorAppConfig
  - operatorGuard
  - OperatorLayoutComponent
  - PlatformAppConfig
  - PlatformLayoutComponent
  - platformManagerGuard
  - SignedOutComponent

COMPONENT_NAME: provideOidcAuth
TYPE: Utility
PURPOSE: Environment-provider factory configuring `angular-auth-oidc-client` per SPA client id.
RESPONSIBILITIES:
  - Build the OIDC configuration from `environment.apiUrl` and the supplied client id.
  - Purge stale well-known endpoint entries from `sessionStorage` before configuring.
SOURCE: `projects/shared/src/core/auth/auth.config.ts`
CALLS:
  - NONE
CALLED_BY:
  - AdminAppConfig
  - OperatorAppConfig
  - PlatformAppConfig

COMPONENT_NAME: apiAuthInterceptor
TYPE: Utility
PURPOSE: Attaches the OIDC bearer token to API requests and retries once after a refresh on 401.
RESPONSIBILITIES:
  - Skip non-API and `SKIP_AUTH_RETRY`-tagged requests.
  - Append the `Authorization: Bearer` header.
  - Refresh the session and replay the request when the backend answers 401.
SOURCE: `projects/shared/src/core/auth/auth.interceptor.ts`
CALLS:
  - OidcSecurityService — read the current access token.
  - AuthService — `refresh()` on 401.
CALLED_BY:
  - AdminAppConfig
  - OperatorAppConfig
  - PlatformAppConfig

COMPONENT_NAME: authGuard
TYPE: Utility
PURPOSE: Route guard requiring an authenticated session.
RESPONSIBILITIES:
  - Allow activation when authenticated, otherwise start the login redirect with the attempted URL.
SOURCE: `projects/shared/src/core/auth/auth.guard.ts`
CALLS:
  - AuthService — `isAuthenticated`, `login(returnUrl)`.
CALLED_BY:
  - AdminRoutes
  - OperatorRoutes
  - PlatformRoutes

COMPONENT_NAME: adminGuard
TYPE: Utility
PURPOSE: Route guard requiring the admin role.
RESPONSIBILITIES:
  - Redirect to `/forbidden` when the session lacks the admin role.
SOURCE: `projects/shared/src/core/auth/admin.guard.ts`
CALLS:
  - AuthService — `isAdmin`.
  - Router — build the `/forbidden` UrlTree.
CALLED_BY:
  - AdminRoutes

COMPONENT_NAME: operatorGuard
TYPE: Utility
PURPOSE: Route guard requiring the operator role.
RESPONSIBILITIES:
  - Redirect to `/forbidden` when the session lacks the operator role.
SOURCE: `projects/shared/src/core/auth/operator.guard.ts`
CALLS:
  - AuthService — `isOperator`.
  - Router — build the `/forbidden` UrlTree.
CALLED_BY:
  - OperatorRoutes

COMPONENT_NAME: customerProfileGuard
TYPE: Utility
PURPOSE: Route guard protecting the shared customer-profile routes.
RESPONSIBILITIES:
  - Allow operators and admins; redirect everyone else to the app root.
SOURCE: `projects/shared/src/core/auth/customer-profile.guard.ts`
CALLS:
  - AuthService — `isOperator`, `isAdmin`.
  - Router — build the root UrlTree.
CALLED_BY:
  - OperatorRoutes

COMPONENT_NAME: mustChangePasswordGuard
TYPE: Utility
PURPOSE: Route guard forcing a password change before any feature route.
RESPONSIBILITIES:
  - Redirect to `/change-password` while the `mustChangePassword` claim is set.
SOURCE: `projects/shared/src/core/auth/must-change-password.guard.ts`
CALLS:
  - AuthService — `mustChangePassword`.
  - Router — build the `/change-password` UrlTree.
CALLED_BY:
  - AdminRoutes
  - OperatorRoutes
  - PlatformRoutes

COMPONENT_NAME: ChangePasswordComponent
TYPE: Utility
PURPOSE: Standalone screen for changing the current user's password.
RESPONSIBILITIES:
  - Validate the new password against the shared password policy.
  - Explain that the password activates a new business and wait for the activation after the change.
  - Submit the change, refresh the token and load the startup data.
SOURCE: `projects/shared/src/core/auth/change-password.component.ts`
CALLS:
  - UsersService — change password.
  - AuthService — `withoutTokenRefresh`, `refresh`, `mustChangePassword`, `login`
  - BusinessActivationService — `isPending`, `waitUntilActive`
  - SESSION_DATA_LOADER — load the startup data of the app
  - Router — navigation.
  - NotificationService — success and error toasts.
  - ErrorMessageResolver — localized failure copy.
  - ApiErrorParser — `parse`
  - suppressErrorNotification — `suppressErrorNotification()`
  - server-errors.util — `applyServerErrors()`, `clearServerErrors()`
CALLED_BY:
  - AdminRoutes
  - OperatorChangePasswordComponent
  - PlatformRoutes

COMPONENT_NAME: BusinessActivationService
TYPE: Service
PURPOSE: Tells whether the business still waits for its activation.
RESPONSIBILITIES:
  - Detect `tenants.client.first_password_required` with a call to the own business.
  - Repeat the call until the business is active.
SOURCE: `projects/shared/src/core/auth/business-activation.service.ts`
CALLS:
  - ClientsService — `getOwnClient`
  - AuthService — `isPlatformManager`
  - ApiErrorParser — `parse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - ChangePasswordComponent
  - OperatorChangePasswordComponent

COMPONENT_NAME: OperatorChangePasswordComponent
TYPE: Gateway
PURPOSE: Operator page `/change-password`.
RESPONSIBILITIES:
  - Send the administrator of a new business to the admin app to activate it.
  - Show the shared password form to everyone else.
SOURCE: `projects/operator/src/app/change-password/operator-change-password.component.ts`
CALLS:
  - ChangePasswordComponent — rendered in the template
  - BusinessActivationService — `isPending`
  - deployed-path.ts — `DeployedPath.fromBase()`, `tenantAppAddress()`
CALLED_BY:
  - OperatorRoutes

COMPONENT_NAME: ForbiddenComponent
TYPE: Utility
PURPOSE: Access-denied screen shown when a role guard rejects activation.
RESPONSIBILITIES:
  - Display the denial message and a logout affordance.
SOURCE: `projects/shared/src/core/auth/forbidden.component.ts`
CALLS:
  - AuthService — read identity, log out.
CALLED_BY:
  - AdminRoutes
  - OperatorRoutes
  - PlatformRoutes

COMPONENT_NAME: ApiErrorParser
TYPE: Utility
PURPOSE: Static parser turning any thrown transport error into a typed `ApiError`.
RESPONSIBILITIES:
  - Map `HttpErrorResponse` RFC 7807 bodies to code, kind, status, detail, field errors, params and trace id.
  - Classify errors as validation, domain, system or network (status 0).
SOURCE: `projects/shared/src/core/errors/api-error.parser.ts`
CALLS:
  - NONE
CALLED_BY:
  - AgreementDialogComponent
  - AgreementListComponent
  - AnalyticsRebuildDetailsStore
  - AnalyticsRevenueStore
  - BusinessActivationService
  - BusinessAdministratorDialogComponent
  - BusinessEditDialogComponent
  - BusinessSettingListComponent
  - BusinessSettingPointsComponent
  - CatalogFileStore
  - CatalogTransfersPurgeDialogComponent
  - CatalogTransfersStore
  - ChangePasswordComponent
  - ChangePriceSheetComponent
  - ClientDetailsComponent
  - ClientExportsPanelComponent
  - ClientFiguresStore
  - ClientFormDialogComponent
  - ClientLimitDialogComponent
  - ClientPointsStore
  - ClientRebuildsComponent
  - RegistrationFormComponent
  - ClientsListComponent
  - ClientStatusDialogComponent
  - ClientUsageRecountComponent
  - CustomerAnalyticsStore
  - CustomerCreateDialogComponent
  - CustomerEquipmentBreakdownStore
  - CustomerProfileComponent
  - DamageReportDetailStore
  - EquipmentDialogComponent
  - errorInterceptor
  - FileDownloadPageComponent
  - FinanceConfirmDialogComponent
  - `geo-location.form.ts`
  - ManagerCreateDialogComponent
  - ManagersListComponent
  - MoneyPointErrorHandler
  - PasswordLinkComponent
  - PlatformSettingListComponent
  - PointCashTabComponent
  - PointDetailPageComponent
  - PointProfileFormComponent
  - PointTransfersTabComponent
  - ProfileAccountComponent
  - ProfileSecurityComponent
  - ProfileStore
  - RentalActionErrorNotifier
  - RentalAgreementComponent
  - RentalSignatureStore
  - RentalTransactionsStore
  - ReportDamageSheetComponent
  - RestoreDialogErrors
  - ReturnableRentalLookupStore
  - ReturnEquipmentScreenComponent
  - RunningShiftStore
  - SettingValueDialogComponent
  - StoredFileDownloadStore
  - TemporaryPasswordComponent
  - TransactionDetailsStore
  - UsageRecountDetailsStore
  - UserCreateDialogComponent
  - UserEditDialogComponent
  - UsersListComponent

COMPONENT_NAME: ErrorMessageResolver
TYPE: Service
PURPOSE: Resolves a typed `ApiError` into localized user-facing copy.
RESPONSIBILITIES:
  - Look up `ErrorMessageCatalog` by backend error code, falling back to status then generic copy.
  - Resolve individual field errors for form binding and summaries.
SOURCE: `projects/shared/src/core/errors/error-message.resolver.ts`
CALLS:
  - ErrorMessages — the localized catalog and status fallbacks.
CALLED_BY:
  - AnalyticsRebuildDetailsStore
  - CatalogFileStore
  - CatalogImportErrorsTableComponent
  - CatalogTransfersListComponent
  - CatalogTransfersPurgeDialogComponent
  - CatalogTransfersStore
  - ChangePasswordComponent
  - ChangePriceSheetComponent
  - ClientDetailsComponent
  - ClientExportsPanelComponent
  - ClientFiguresComponent
  - ClientLimitDialogComponent
  - ClientPointsStore
  - ClientRebuildsComponent
  - ClientsListComponent
  - ClientStatusDialogComponent
  - ClientUsageRecountComponent
  - CustomerCreateDialogComponent
  - CustomerProfileComponent
  - EquipmentDialogComponent
  - errorInterceptor
  - FileDownloadPageComponent
  - ManagerCreateDialogComponent
  - ManagersListComponent
  - MoneyPointErrorHandler
  - OperatorCashCollectionComponent
  - OperatorShiftClosureComponent
  - PasswordLinkComponent
  - PointCashTabComponent
  - PointDetailPageComponent
  - PointMoneyMoveDialogComponent
  - PointProfileFormComponent
  - PointTransfersTabComponent
  - ProfileAccountComponent
  - ProfileSecurityComponent
  - ProfileStore
  - ReportDamageSheetComponent
  - RestoreDialogErrors
  - ReturnableRentalLookupStore
  - ReturnEquipmentScreenComponent
  - RunningShiftStore
  - server-errors.util
  - ShiftClosureDialogComponent
  - TemporaryPasswordComponent
  - UsageRecountDetailsStore
  - UserCreateDialogComponent
  - UserEditDialogComponent
  - UsersListComponent

COMPONENT_NAME: RentalActionErrorNotifier
TYPE: Service
PURPOSE: Shared toast for failed rental management actions (draft edit, lifecycle, repricing, add equipment, return, debt write-off).
RESPONSIBILITIES:
  - Parse the failure, resolve localized copy (e.g. `scope.not_established`, `rental.point.inactive`, `rental.point.permanently_closed`, `rental.return.point_not_accepting`, rental `shared.resource.not_found` = not found at the working point) and toast it: warning for stale rentals (`isStaleRentalError`: `rental.status.invalid`, `shared.resource.not_found`), error otherwise.
  - Return the parsed `ApiError` so callers can refresh stale views.
SOURCE: `projects/shared/src/core/errors/rental-action-error.notifier.ts`
CALLS:
  - NotificationService — toast.
  - ApiErrorParser — `parse`
CALLED_BY:
  - AddEquipmentDialogComponent
  - RentalActionButtonsComponent
  - RentalAgreementComponent
  - RentalDetailPanelComponent
  - RentalHistoryCardListComponent
  - RentalStep2Component
  - ReturnEquipmentScreenComponent

COMPONENT_NAME: NotificationService
TYPE: Service
PURPOSE: The single sanctioned snackbar facade for user-facing messages.
RESPONSIBILITIES:
  - Expose `success()`, `info()`, `warn()` and `error()` with severity-specific styling and duration.
SOURCE: `projects/shared/src/core/errors/notification.service.ts`
CALLS:
  - MatSnackBar — render the toast.
CALLED_BY:
  - AgreementDialogComponent
  - AgreementListComponent
  - BusinessAdministratorDialogComponent
  - BusinessEditDialogComponent
  - BusinessSettingListComponent
  - BusinessSettingPointsComponent
  - CatalogFileStore
  - CatalogImportErrorsTableComponent
  - CatalogTransfersPurgeDialogComponent
  - ChangePasswordComponent
  - ChangePriceSheetComponent
  - ClientDetailsComponent
  - ClientExportsPanelComponent
  - ClientFormDialogComponent
  - ClientLimitDialogComponent
  - ClientRebuildsComponent
  - RegistrationFormComponent
  - ClientStatusDialogComponent
  - ClientUsageRecountComponent
  - CustomerCreateDialogComponent
  - CustomerProfileComponent
  - EquipmentDialogComponent
  - errorInterceptor
  - FileDownloadPageComponent
  - ManagerCreateDialogComponent
  - ManagersListComponent
  - MoneyPointErrorHandler
  - OperatorCashCollectionComponent
  - OperatorShiftClosureComponent
  - PasswordLinkComponent
  - PlatformSettingListComponent
  - PointCashTabComponent
  - PointDetailPageComponent
  - PointLedgerUnavailableNotifier
  - PointMoneyMoveDialogComponent
  - PointMoneyMoveLauncher
  - PointProfileFormComponent
  - PointStatusActionsComponent
  - PointTransfersTabComponent
  - ProfileAccountComponent
  - ProfileSecurityComponent
  - ProfileStore
  - PwaUpdateService
  - RentalActionButtonsComponent
  - RentalActionErrorNotifier
  - RentalAgreementComponent
  - RentalCostSectionComponent
  - RentalDetailPanelComponent
  - RentalHistoryCardListComponent
  - RentalSignatureStore
  - RentalStep2Component
  - ReportDamageSheetComponent
  - RestoreDialogErrors
  - RestoreRunbookComponent
  - ReturnableRentalLookupStore
  - ReturnEquipmentScreenComponent
  - RunningShiftStore
  - SettingValueDialogComponent
  - ShiftClosureDialogComponent
  - TransactionDetailsStore
  - UserCreateDialogComponent
  - UserEditDialogComponent
  - UsersListComponent

COMPONENT_NAME: ErrorService
TYPE: Store
PURPOSE: Holds the most recent `ApiError` as a signal for diagnostics.
RESPONSIBILITIES:
  - Store and clear the last intercepted error.
SOURCE: `projects/shared/src/core/interceptors/error.service.ts`
CALLS:
  - NONE
CALLED_BY:
  - errorInterceptor

COMPONENT_NAME: errorInterceptor
TYPE: Utility
PURPOSE: Global HTTP error funnel — parses, records and toasts failures, then rethrows.
RESPONSIBILITIES:
  - Parse every failed response with `ApiErrorParser`.
  - Record it in `ErrorService`.
  - On `scope.not_established` (409): mark `OperatingScopeStore.notEstablished` and warn once — never a login redirect.
  - On `tenants.client.first_password_required` (403): `AuthService.requirePasswordChange()`, no toast.
  - Otherwise toast the resolved message unless the status is 401 or the request carries `SUPPRESS_ERROR_NOTIFICATION`; client-defect codes (e.g. `scope.caller_supplied`, `scope.point_header_invalid`) get the correlation id appended by `ErrorMessageResolver`. `identity.settings.working_point_not_applicable` (422, non-operator setting a working point) and `rental.point.permanently_closed` (422 on availability, `params.pointSlug`) resolve to their own messages the same way, with no special store handling.
  - Rethrow so callers can still handle the error locally.
SOURCE: `projects/shared/src/core/interceptors/error.interceptor.ts`
CALLS:
  - ApiErrorParser — typed parsing.
  - ErrorService — record the last error.
  - ErrorMessageResolver — localized copy.
  - NotificationService — toast.
  - OperatingScopeStore — `markNotEstablished`
  - SessionEndReasonStore — `record`
  - AuthService — `endSession`
CALLED_BY:
  - AdminAppConfig
  - GatewayAppConfig
  - OperatorAppConfig
  - PlatformAppConfig

COMPONENT_NAME: acceptLanguageInterceptor
TYPE: Utility
PURPOSE: Injects the user's locale into API requests.
RESPONSIBILITIES:
  - Set `Accept-Language` from `UserStore.locale()` on API-bound requests only.
SOURCE: `projects/shared/src/core/interceptors/accept-language.interceptor.ts`
CALLS:
  - UserStore — read the active locale.
CALLED_BY:
  - AdminAppConfig
  - GatewayAppConfig
  - OperatorAppConfig
  - PlatformAppConfig

COMPONENT_NAME: HealthService
TYPE: Service
PURPOSE: Queries Spring Boot actuator endpoints and exposes backend status as signals.
RESPONSIBILITIES:
  - Fetch the actuator health and info endpoints.
  - Expose `status`, `components`, `serverInfo`, `lastChecked` and `error`.
SOURCE: `projects/shared/src/core/health/health.service.ts`
CALLS:
  - HttpClient — direct actuator calls (not covered by the OpenAPI spec).
CALLED_BY:
  - HealthIndicatorComponent
  - HealthPollerService

COMPONENT_NAME: HealthPollerService
TYPE: Worker
PURPOSE: Background poller driving periodic health checks for the lifetime of the app.
RESPONSIBILITIES:
  - Run an interval of `environment.healthPollIntervalMs` and trigger a health check on each tick.
SOURCE: `projects/shared/src/core/health/health-poller.service.ts`
CALLS:
  - HealthService — `checkHealth()`.
CALLED_BY:
  - AdminAppConfig
  - GatewayAppConfig
  - OperatorAppConfig
  - PlatformAppConfig

COMPONENT_NAME: SseService
TYPE: Consumer
PURPOSE: Default `SSE_PROVIDER` implementation wrapping the browser `EventSource`.
RESPONSIBILITIES:
  - Open an `EventSource` for a URL and re-enter the Angular zone for each message.
SOURCE: `projects/shared/src/core/api/event-source/sse-provider.service.ts`
CALLS:
  - NgZone — re-enter Angular on message delivery.
CALLED_BY:
  - AdminAppConfig
  - OperatorAppConfig

COMPONENT_NAME: LocaleRedirectService
TYPE: Service
PURPOSE: Performs a hard navigation to the same route under a different locale build.
RESPONSIBILITIES:
  - Rebuild the current URL with `DeployedPath` and the target locale segment, then assign it.
SOURCE: `projects/shared/src/core/locale-redirect.service.ts`
CALLS:
  - DeployedPath — rebuild prefix/app/locale/route.
  - localeSegment — map the locale code.
CALLED_BY:
  - UserStore

COMPONENT_NAME: PwaUpdateService
TYPE: Worker
PURPOSE: Drives the operator service-worker update lifecycle.
RESPONSIBILITIES:
  - Listen for `VERSION_READY`, `VERSION_INSTALLATION_FAILED` and `unrecoverable` events.
  - Check for updates on a 15-minute throttle and on `visibilitychange` to visible.
  - Prompt the user with a confirm dialog, then activate the update and reload.
SOURCE: `projects/operator/src/app/core/pwa-update.service.ts`
CALLS:
  - SwUpdate — version events, `checkForUpdate()`, `activateUpdate()`.
  - ConfirmDialogComponent — reload prompt and unrecoverable-state prompt.
  - NotificationService — update-failure toast.
CALLED_BY:
  - OperatorAppConfig

COMPONENT_NAME: GeoLocationSaveError
TYPE: Utility
PURPOSE: Error wrapper marking a failure of saving the location rather than its owner.
RESPONSIBILITIES:
  - Carry the original cause.
SOURCE: `projects/shared/src/core/api/geo/geo.service.ts`
CALLS:
  - NONE
CALLED_BY:
  - GeoService

COMPONENT_NAME: PublicGeoService
TYPE: Service
PURPOSE: Variant of `GeoService` that uses the endpoints open to signed-out visitors.
RESPONSIBILITIES:
  - Search countries and cities, list time zones and save a location without a session.
SOURCE: `projects/shared/src/core/api/geo/public-geo.service.ts`
CALLS:
  - GeoService — base class
CALLED_BY:
  - ClientRegistrationComponent
  - RegistrationGeoSectionComponent

COMPONENT_NAME: HttpPointLedgerReader
TYPE: Service
PURPOSE: Default `PointLedgerReader`: point positions, period results and movements over HTTP.
RESPONSIBILITIES:
  - Send requests in business scope, without the `X-Point-Slug` header.
  - Map responses with `PointFinanceMapper`.
SOURCE: `projects/shared/src/core/api/point-finance/http-point-ledger.reader.ts`
CALLS:
  - FinanceService — `getPointPositions`, `getPointResults`, `getPointResult`, `getPointMovements`
  - PointFinanceMapper — `positionsOverviewFromResponse`, `periodResultsFromFigures`, `movementPageFromResponse`
CALLED_BY:
  - `point-ledger.reader.ts`
  - PointLedgerReader

COMPONENT_NAME: PointLedgerUnavailableError
TYPE: Utility
PURPOSE: Error meaning that a point ledger endpoint is not available.
RESPONSIBILITIES:
  - Carry the endpoint name.
SOURCE: `projects/shared/src/core/api/point-finance/point-ledger-unavailable.error.ts`
CALLS:
  - NONE
CALLED_BY:
  - UnavailablePointLedgerReader

COMPONENT_NAME: PointLedgerUnavailableNotifier
TYPE: Service
PURPOSE: Warns that point money figures are unavailable.
RESPONSIBILITIES:
  - Toast only for `PointLedgerUnavailableError`, at most once per repeat window.
SOURCE: `projects/shared/src/core/api/point-finance/point-ledger-unavailable.notifier.ts`
CALLS:
  - NotificationService — `warn`
CALLED_BY:
  - PointMoneyOverviewStore
  - PointMovementsStore
  - PointPositionsStore
  - PointResultsStore

COMPONENT_NAME: UnavailablePointLedgerReader
TYPE: Utility
PURPOSE: Alternative `PointLedgerReader` whose every method fails as unavailable; no provider binds it.
RESPONSIBILITIES:
  - Return `PointLedgerUnavailableError` from each method.
SOURCE: `projects/shared/src/core/api/point-finance/unavailable-point-ledger.reader.ts`
CALLS:
  - PointLedgerUnavailableError — instantiated
CALLED_BY:
  - NONE

COMPONENT_NAME: RestoreRunService
TYPE: Service
PURPOSE: Hand-written client of the restore run endpoints under `/api/platform/clients/{slug}/restore-runs`.
RESPONSIBILITIES:
  - List, start, step and finish runs through `HttpClient`, mapping with `RestoreRunMapper`.
  - Suppress the global error toast.
SOURCE: `projects/shared/src/core/api/restore-run/restore-run.service.ts`
CALLS:
  - HttpClient — transport.
  - RestoreRunMapper — `fromResponse`, `toStartRequest`, `toCompleteRequest`, `toFinishRequest`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - ClientRestoreRunsStore

COMPONENT_NAME: platformManagerGuard
TYPE: Utility
PURPOSE: Route guard of the platform app.
RESPONSIBILITIES:
  - Allow only `PLATFORM_MANAGER`, otherwise redirect to `/forbidden`.
SOURCE: `projects/shared/src/core/auth/platform-manager.guard.ts`
CALLS:
  - Router — navigation.
  - AuthService — `isPlatformManager`
CALLED_BY:
  - PlatformRoutes

COMPONENT_NAME: SessionEndReasonStore
TYPE: Store
PURPOSE: Remembers in `sessionStorage` why the session ended.
RESPONSIBILITIES:
  - Record only known codes (business suspended, closed or not yet active, sign-in refused).
  - Clear the reason before a new sign-in.
SOURCE: `projects/shared/src/core/auth/session-end-reason.store.ts`
CALLS:
  - NONE
CALLED_BY:
  - AuthService
  - errorInterceptor
  - SignedOutComponent

COMPONENT_NAME: SignedOutComponent
TYPE: Gateway
PURPOSE: Page `/signed-out`: explains why the session ended.
RESPONSIBILITIES:
  - Show the message of the recorded reason.
  - Start a new sign-in.
SOURCE: `projects/shared/src/core/auth/signed-out.component.ts`
CALLS:
  - AuthService — `signInAgain`
  - SessionEndReasonStore — `code`
CALLED_BY:
  - AdminRoutes
  - OperatorRoutes
  - PlatformRoutes

COMPONENT_NAME: ErrorMessages
TYPE: Utility
PURPOSE: The `$localize` catalogue of error copy: by backend code, HTTP status and generic.
RESPONSIBILITIES:
  - Provide message templates to `ErrorMessageResolver`.
  - Append the trace id to a message.
SOURCE: `projects/shared/src/core/errors/error-messages.ts`
CALLS:
  - server-errors.util — `applyServerErrors()`
CALLED_BY:
  - ErrorMessageResolver

COMPONENT_NAME: pointInterceptor
TYPE: Utility
PURPOSE: HTTP interceptor of the operator app that adds the current rental point.
RESPONSIBILITIES:
  - Set `X-Point-Slug` on API requests unless `SKIP_POINT_SCOPE` is set or no point is selected.
SOURCE: `projects/shared/src/core/interceptors/point.interceptor.ts`
CALLS:
  - CurrentPointStore — `currentSlug`
CALLED_BY:
  - OperatorAppConfig

### Mappers (three-layer data pipeline)

COMPONENT_NAME: AgreementSignatureMapper
TYPE: Utility
PURPOSE: Converts signature responses into signature domain models.
RESPONSIBILITIES:
  - Map created-signature and signature-summary responses.
SOURCE: `projects/shared/src/core/mappers/agreement-signature.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - AgreementSigningStore
  - RentalSignatureStore

COMPONENT_NAME: AgreementTemplateMapper
TYPE: Utility
PURPOSE: Converts agreement-template payloads in both directions.
RESPONSIBILITIES:
  - Map summary, detail, variable and rental-agreement responses.
  - Build template create/update and PDF-preview requests.
SOURCE: `projects/shared/src/core/mappers/agreement-template.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - AgreementSigningStore
  - AgreementTemplateStore

COMPONENT_NAME: AnalyticsCustomerMapper
TYPE: Utility
PURPOSE: Converts customer analytics responses into domain models.
RESPONSIBILITIES:
  - Map customer summary, ranked-spend pages and equipment breakdowns.
SOURCE: `projects/shared/src/core/mappers/analytics-customer.mapper.ts`
CALLS:
  - PageMapper — wrap paged spend rows.
  - AnalyticsRevenueMapper — `metricsFromResponse`
CALLED_BY:
  - CustomerAnalyticsStore
  - CustomerEquipmentBreakdownStore

COMPONENT_NAME: AnalyticsRevenueMapper
TYPE: Utility
PURPOSE: Converts revenue report responses into a single `RevenueReport` shape per dimension.
RESPONSIBILITIES:
  - Map revenue metrics and generic bucket structures.
  - Map operator, equipment-type and equipment-unit reports.
SOURCE: `projects/shared/src/core/mappers/analytics-revenue.mapper.ts`
CALLS:
  - makeMoney — `makeMoney()`
CALLED_BY:
  - AnalyticsCustomerMapper
  - EquipmentTypeRevenueSource
  - EquipmentUnitRevenueSource
  - OperatorRevenueSource
  - PointRevenueSource

COMPONENT_NAME: BusinessSettingMapper
TYPE: Utility
PURPOSE: Converts business-setting views and history entries into domain models and builds BUSINESS- or POINT-level change/reset requests (per-point values in `pointValues`; sources include `DERIVED` and `NOT_DECLARED`).
RESPONSIBILITIES:
  - Derive the value kind from `valueType` (`MINUTES` → minutes, `MONEY` → money, the three text types → text, anything else → unknown, read-only).
  - Keep typed JSON values as number or string; send `value` as a string (`SettingChangeRequest.value` is a `String`).
  - Read `params.violations[]` of `settings.value.invalid` for inline errors.
SOURCE: `projects/shared/src/core/mappers/business-setting.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - BusinessCurrencyStore
  - BusinessSettingHistoryStore
  - BusinessSettingsStore
  - PlatformSettingMapper
  - SettingValueDialogComponent

COMPONENT_NAME: BalanceMapper
TYPE: Utility
PURPOSE: Converts account-balance responses into `CustomerBalance`.
RESPONSIBILITIES:
  - Map balance envelopes to the domain balance model.
SOURCE: `projects/shared/src/core/mappers/balance.mapper.ts`
CALLS:
  - makeMoney — build `Money` values.
CALLED_BY:
  - CustomerFinanceStore

COMPONENT_NAME: CustomerFinanceMapper
TYPE: Utility
PURPOSE: Builds deposit and withdrawal request bodies.
RESPONSIBILITIES:
  - Map `CustomerDepositWrite` and `CustomerWithdrawalWrite` to requests.
SOURCE: `projects/shared/src/core/mappers/customer-finance.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - CustomerFinanceStore

COMPONENT_NAME: CustomerMapper
TYPE: Utility
PURPOSE: Converts customer responses and write models.
RESPONSIBILITIES:
  - Map detail and search responses to `Customer`.
  - Build the customer create/update request.
SOURCE: `projects/shared/src/core/mappers/customer.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - BatchRentalPropertyStore
  - CustomerListStore
  - CustomerNameResolver
  - CustomerStore
  - RentalStore

COMPONENT_NAME: DamageReportMapper
TYPE: Utility
PURPOSE: Converts damage-report payloads in both directions.
RESPONSIBILITIES:
  - Map detail and summary responses.
  - Build the register-damage-report request.
SOURCE: `projects/shared/src/core/mappers/damage-report.mapper.ts`
CALLS:
  - EquipmentConditionMapper — `fromSlugString`
  - makeMoney — `makeMoney()`
CALLED_BY:
  - DamageReportCreateStore
  - DamageReportDetailStore
  - DamageReportStore

COMPONENT_NAME: EquipmentConditionMapper
TYPE: Utility
PURPOSE: Resolves equipment-condition slugs to localized condition descriptors.
RESPONSIBILITIES:
  - Expose the condition catalogue and slug lookups.
SOURCE: `projects/shared/src/core/mappers/equipment-condition.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - DamageReportMapper
  - EquipmentMapper

COMPONENT_NAME: EquipmentSearchItemMapper
TYPE: Utility
PURPOSE: Converts equipment responses into the search/selection item shape.
RESPONSIBILITIES:
  - Map catalogue and availability responses, enriching with equipment-type names.
SOURCE: `projects/shared/src/core/mappers/equipment-search-item.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - BatchRentalPropertyStore
  - EquipmentScanResolverService
  - EquipmentSearchStore

COMPONENT_NAME: EquipmentTypeMapper
TYPE: Utility
PURPOSE: Converts equipment-type payloads in both directions.
RESPONSIBILITIES:
  - Map responses to `EquipmentType` and build create/update requests.
SOURCE: `projects/shared/src/core/mappers/equipment-type.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - EquipmentTypeStore

COMPONENT_NAME: EquipmentUnitViewModelMapper
TYPE: Utility
PURPOSE: Builds the presentation view model consumed by the equipment-unit card components.
RESPONSIBILITIES:
  - Project search items and rental equipment items into a single card view model.
SOURCE: `projects/shared/src/core/mappers/equipment-unit-view-model.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - RentalDetailPanelComponent
  - RentalEquipmentSectionComponent (create flow)
  - RentalEquipmentSectionComponent (detail flow)
  - ReturnEquipmentScreenComponent

COMPONENT_NAME: EquipmentMapper
TYPE: Utility
PURPOSE: Converts equipment payloads in both directions.
RESPONSIBILITIES:
  - Map catalogue responses to `Equipment` and build the write request.
SOURCE: `projects/shared/src/core/mappers/equipment.mapper.ts`
CALLS:
  - EquipmentConditionMapper — resolve the condition descriptor.
CALLED_BY:
  - EquipmentStore
  - EquipmentUnitOptionsStore

COMPONENT_NAME: ManagedUserMapper
TYPE: Utility
PURPOSE: Converts user-administration payloads in both directions.
RESPONSIBILITIES:
  - Map user responses and creation results; build create/update requests.
SOURCE: `projects/shared/src/core/mappers/managed-user.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - ManagedUserStore

COMPONENT_NAME: makeMoney
TYPE: Utility
PURPOSE: Free function constructing the `Money` value object with the default currency.
RESPONSIBILITIES:
  - Pair an amount with a currency symbol.
SOURCE: `projects/shared/src/core/mappers/money.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - AnalyticsRevenueMapper
  - AnalyticsRevenueStore
  - BalanceMapper
  - CostCalculationMapper
  - DamageReportMapper
  - OperatorCashCollectionComponent
  - OperatorCollectionStore
  - PointFinanceMapper
  - PointMoneyErrorClassifier
  - PointMoneyMoveDialogComponent
  - PointMoneyMoveStore
  - RentalCostCalculationStore
  - RentalDashboardMapper
  - RentalMapper
  - RentalPriceControlComponent
  - RentalStore
  - RentalTransactionsStore
  - RentalValidationStore
  - ReturnEquipmentCostStore
  - `shift-closure-presentation.ts`
  - ShiftClosureStore
  - ShiftDifference
  - TransactionListItemComponent
  - TransactionMapper

COMPONENT_NAME: PageMapper
TYPE: Utility
PURPOSE: Generic paged-envelope converter.
RESPONSIBILITIES:
  - Map an API page plus an item mapper into the domain `Page<T>`.
SOURCE: `projects/shared/src/core/mappers/page.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - AnalyticsCustomerMapper
  - CatalogTransfersStore
  - ClientRebuildsStore
  - ClientRegistryStore
  - DamageReportStore
  - UsageRecountsStore

COMPONENT_NAME: PricingTypeMapper
TYPE: Utility
PURPOSE: Converts pricing-type responses.
RESPONSIBILITIES:
  - Map responses to `PricingType`.
SOURCE: `projects/shared/src/core/mappers/pricing-type.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - PricingTypeStore

COMPONENT_NAME: RentalDashboardMapper
TYPE: Utility
PURPOSE: Converts rental payloads for list, detail, return and pricing flows.
RESPONSIBILITIES:
  - Build list items from summaries plus customer and equipment-name lookups.
  - Build the rental detail state and rental equipment items.
  - Build return, confirm-return and pricing requests.
SOURCE: `projects/shared/src/core/mappers/rental-dashboard.mapper.ts`
CALLS:
  - makeMoney — build monetary fields.
CALLED_BY:
  - RentalListStore
  - RentalStore
  - ReturnableRentalMapper

COMPONENT_NAME: RentalMapper
TYPE: Utility
PURPOSE: Converts rental summaries and the rental create request.
RESPONSIBILITIES:
  - Map rental summaries to `CustomerRentalSummary`.
  - Build the rental create request from `RentalWrite`.
SOURCE: `projects/shared/src/core/mappers/rental.mapper.ts`
CALLS:
  - makeMoney — `makeMoney()`
CALLED_BY:
  - RentalSearchStore
  - RentalStore

COMPONENT_NAME: CostCalculationMapper
TYPE: Utility
PURPOSE: The only injectable mapper — builds cost-calculation requests and parses estimates and quotes.
RESPONSIBILITIES:
  - Build the calculation request from the draft, resolving the special tariff id.
  - Stamp the simulated clock into the request when time travel is active.
  - Map calculation and quote responses to `RentalCostEstimate` / `RentalCostQuote`.
SOURCE: `projects/shared/src/core/mappers/cost-calculation.mapper.ts`
CALLS:
  - makeMoney — `makeMoney()`
CALLED_BY:
  - RentalCostCalculationStore
  - RentalPricingStore
  - ReturnEquipmentCostStore

COMPONENT_NAME: TariffMapper
TYPE: Utility
PURPOSE: Converts tariff payloads in both directions.
RESPONSIBILITIES:
  - Map responses to `Tariff`, resolving equipment types and pricing types.
  - Build the tariff write request.
SOURCE: `projects/shared/src/core/mappers/tariff.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - TariffStore

COMPONENT_NAME: TransactionMapper
TYPE: Utility
PURPOSE: Converts transaction payloads for history, search and detail views.
RESPONSIBILITIES:
  - Map transaction items, summaries and details.
  - Derive the latest hold amount from a transaction list.
SOURCE: `projects/shared/src/core/mappers/transaction.mapper.ts`
CALLS:
  - makeMoney — build monetary fields.
CALLED_BY:
  - CustomerTransactionsStore
  - RentalTransactionsStore
  - ReturnEquipmentCostStore
  - TransactionDetailsStore
  - TransactionSearchStore

COMPONENT_NAME: UserProfileMapper
TYPE: Utility
PURPOSE: Converts the current-user response into `UserProfile`.
RESPONSIBILITIES:
  - Map identity and account-status fields.
SOURCE: `projects/shared/src/core/mappers/user-profile.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - AuthService

COMPONENT_NAME: UserSettingsMapper
TYPE: Utility
PURPOSE: Converts user settings and preferences in both directions.
RESPONSIBILITIES:
  - Map user responses and raw settings records to `UserSettings`.
  - Build the settings patch request.
SOURCE: `projects/shared/src/core/mappers/user-settings.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - AuthService
  - ProfileStore
  - UserStore

COMPONENT_NAME: PointFinanceMapper
TYPE: Utility
PURPOSE: Converts point-finance payloads into point-finance domain models.
RESPONSIBILITIES:
  - Normalize position kinds (`CASH`, `CARD_TERMINAL`, `BANK`, `REVENUE`, `CORRECTIONS`); unknown kinds are ignored, missing kinds become 0.
  - Provide two-decimal money helpers (`money`, `sum`) used for period totals.
  - Normalize movement kinds (`DEPOSIT`, `WITHDRAWAL`, `CAPTURE`, `PENALTY`, `ADJUSTMENT`, `COLLECTION`, `TERMINAL_SETTLEMENT`, `SHIFT_DISCREPANCY`); unknown kinds become `OTHER`.
  - `runningShiftFromResponse`: group `movements[{type, amount}]` by kind and sum (backend order kept, `PAYOUT` → `WITHDRAWAL`, zero totals dropped); `expectedCash` is the backend value.
  - `collectionToRequest` / `collectionFromResponse`: `{ idempotencyKey, amount }` out; `{ transactionId, pointSlug, amount, cashPosition, recordedAt }` in (`shiftId` not mapped).
  - `closureToRequest` / `closureFromResponse` (`ShiftClosureWrite` / `ShiftClosure`; the closing user id is not mapped).
SOURCE: `projects/shared/src/core/mappers/point-finance.mapper.ts`
CALLS:
  - makeMoney — `makeMoney()`
CALLED_BY:
  - HttpPointLedgerReader
  - OperatorCollectionStore
  - PointFinanceService
  - PointMoneyMoveStore

COMPONENT_NAME: AnalyticsRebuildMapper
TYPE: Utility
PURPOSE: Converts reporting rebuild responses.
RESPONSIBILITIES:
  - Map summary, details and started responses.
SOURCE: `projects/shared/src/core/mappers/analytics-rebuild.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - AnalyticsRebuildDetailsStore
  - ClientRebuildsStore

COMPONENT_NAME: BusinessRegistrationMapper
TYPE: Utility
PURPOSE: Converts the public sign-up request and responses.
RESPONSIBILITIES:
  - Map the registration write, both slug check shapes and both registration results.
SOURCE: `projects/shared/src/core/mappers/business-registration.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - PublicBusinessRegistrationApi
  - PlatformBusinessRegistrationApi

COMPONENT_NAME: CatalogTransferMapper
TYPE: Utility
PURPOSE: Converts catalogue transfer records and their filter.
RESPONSIBILITIES:
  - Map a transfer and build filter parameters.
SOURCE: `projects/shared/src/core/mappers/catalog-transfer.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - CatalogTransfersStore

COMPONENT_NAME: ClientChangeMapper
TYPE: Utility
PURPOSE: Converts client change records.
RESPONSIBILITIES:
  - Map a change response.
SOURCE: `projects/shared/src/core/mappers/client-change.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - ClientChangeHistoryStore
  - OwnBusinessHistoryStore

COMPONENT_NAME: ClientExportMapper
TYPE: Utility
PURPOSE: Converts client exports and file download descriptions.
RESPONSIBILITIES:
  - Map an export and a download description.
SOURCE: `projects/shared/src/core/mappers/client-export.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - ClientExportsStore
  - StoredFileDownloadStore

COMPONENT_NAME: ClientFiguresMapper
TYPE: Utility
PURPOSE: Converts client summary figures and their query.
RESPONSIBILITIES:
  - Map amounts by currency and build filter parameters.
SOURCE: `projects/shared/src/core/mappers/client-figures.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - ClientFiguresStore

COMPONENT_NAME: ClientNotificationMapper
TYPE: Utility
PURPOSE: Converts client notifications.
RESPONSIBILITIES:
  - Map a notification response.
SOURCE: `projects/shared/src/core/mappers/client-notification.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - ClientNotificationsStore

COMPONENT_NAME: ClientPointMapper
TYPE: Utility
PURPOSE: Converts the rental points of a client.
RESPONSIBILITIES:
  - Map a point response.
SOURCE: `projects/shared/src/core/mappers/client-point.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - ClientPointsStore

COMPONENT_NAME: TemporaryPasswordMapper
TYPE: Utility
PURPOSE: Converts renewal link data.
RESPONSIBILITIES:
  - Build the token request and map the link state and the requested password.
SOURCE: `projects/shared/src/core/mappers/temporary-password.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - TemporaryPasswordStore

COMPONENT_NAME: ClientMapper
TYPE: Utility
PURPOSE: Converts client registry data.
RESPONSIBILITIES:
  - Map summary, details and temporary-password responses.
  - Build update, own-profile update and status requests with the expected version.
SOURCE: `projects/shared/src/core/mappers/client.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - ClientRegistryStore
  - OwnBusinessStore

COMPONENT_NAME: GeoMapper
TYPE: Utility
PURPOSE: Converts countries, cities, time zones and locations.
RESPONSIBILITIES:
  - Map geography responses and build a location request.
SOURCE: `projects/shared/src/core/mappers/geo.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - GeoService

COMPONENT_NAME: PlatformManagerMapper
TYPE: Utility
PURPOSE: Converts platform manager accounts.
RESPONSIBILITIES:
  - Map an account and its creation result.
  - Build the create request.
SOURCE: `projects/shared/src/core/mappers/platform-manager.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - PlatformManagerStore
  - PlatformSettingChangesStore

COMPONENT_NAME: PlatformSettingMapper
TYPE: Utility
PURPOSE: Converts platform settings into the same `BusinessSetting` model the admin app uses.
RESPONSIBILITIES:
  - Map settings and changes.
  - Build the change request.
SOURCE: `projects/shared/src/core/mappers/platform-setting.mapper.ts`
CALLS:
  - BusinessSettingMapper — `toValue`, `kindOf`, `ruleFromResponse`
CALLED_BY:
  - PlatformSettingChangesStore
  - PlatformSettingsStore

COMPONENT_NAME: PointMapper
TYPE: Utility
PURPOSE: Converts rental points.
RESPONSIBILITIES:
  - Map a point and build create and update requests.
SOURCE: `projects/shared/src/core/mappers/point.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - CurrentPointStore
  - PointAdminStore

COMPONENT_NAME: RestoreRunMapper
TYPE: Utility
PURPOSE: Converts restore runs and their requests.
RESPONSIBILITIES:
  - Map a run.
  - Build start, complete-step and finish requests.
SOURCE: `projects/shared/src/core/mappers/restore-run.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - RestoreRunService

COMPONENT_NAME: ReturnableRentalMapper
TYPE: Utility
PURPOSE: Converts rentals offered for return.
RESPONSIBILITIES:
  - Map a returnable rental response.
SOURCE: `projects/shared/src/core/mappers/returnable-rental.mapper.ts`
CALLS:
  - RentalDashboardMapper — `toDetailState`
CALLED_BY:
  - ReturnableRentalLookupStore

COMPONENT_NAME: SubscriptionLimitMapper
TYPE: Utility
PURPOSE: Converts limits, usage and limit changes; a negative value means unlimited.
RESPONSIBILITIES:
  - Map limit, usage and change responses.
  - Build change and reset requests.
SOURCE: `projects/shared/src/core/mappers/subscription-limit.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - ClientLimitHistoryStore
  - ClientLimitsStore
  - UsageStore

COMPONENT_NAME: UsageRecountMapper
TYPE: Utility
PURPOSE: Converts usage recounts.
RESPONSIBILITIES:
  - Map summary, details and started responses.
  - Build the start request.
SOURCE: `projects/shared/src/core/mappers/usage-recount.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - UsageRecountDetailsStore
  - UsageRecountsStore

### Global stores (providedIn: 'root')

COMPONENT_NAME: UserStore
TYPE: Store
PURPOSE: Holds the authenticated user profile, settings and effective locale.
RESPONSIBILITIES:
  - Expose `currentUser`, `isAuthenticated`, `userRoles`, `settings`, `preferences`, `locale`.
  - Cache settings in `localStorage` under `user_settings` and restore them on boot.
  - Trigger a locale redirect when the preferred locale differs from the running build.
SOURCE: `projects/shared/src/core/state/user.store.ts`
CALLS:
  - UserSettingsMapper — normalize stored and fetched settings.
  - LocaleRedirectService — hard-navigate to the matching locale build.
  - DeployedPath — `fromBase`
CALLED_BY:
  - acceptLanguageInterceptor
  - AppBrandComponent
  - AuthService
  - CurrentPointStore
  - OperatorLayoutComponent
  - ProfileAccountComponent
  - ProfileMenuComponent
  - ProfilePreferencesComponent
  - ProfileStore
  - UsersListComponent

COMPONENT_NAME: ProfileStore
TYPE: Store
PURPOSE: Writes the current user's profile, preferences and password.
RESPONSIBILITIES:
  - Save preferences, working point and phone through the backend, updating `UserStore` on success.
  - Save email and display name locally only: the backend has no self-service endpoint for them, so the change is lost on reload.
  - Change the password, letting the error reach the caller.
  - Skip the backend when `PROFILE_STUB_MODE` is true; no app provides it any more.
SOURCE: `projects/shared/src/core/state/profile.store.ts`
CALLS:
  - UsersService — persist profile, settings and password.
  - UserStore — apply the saved settings.
  - NotificationService — report settings failures.
  - ErrorMessageResolver — localized failure copy.
  - UserSettingsMapper — build request and response shapes.
  - ApiErrorParser — `parse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - CurrentPointStore
  - ProfileAccountComponent
  - ProfilePreferencesComponent
  - ProfileSecurityComponent

COMPONENT_NAME: EquipmentTypeStore
TYPE: Store
PURPOSE: Global equipment-type lookup and CRUD.
RESPONSIBILITIES:
  - Load and cache all equipment types as signals.
  - Expose `typesForEquipment` (special-tariff types filtered out).
  - Create and update equipment types.
SOURCE: `projects/shared/src/core/state/equipment-type.store.ts`
CALLS:
  - EquipmentTypesService — list, create, update.
  - EquipmentTypeMapper — response/request conversion.
CALLED_BY:
  - CustomerEquipmentBreakdownStore
  - EquipmentListComponent
  - EquipmentScanResolverService
  - EquipmentSearchStore
  - EquipmentStore
  - EquipmentTypeDialogComponent
  - EquipmentTypeDropdownComponent
  - EquipmentTypeFilePageComponent
  - EquipmentTypeListComponent
  - EquipmentTypeRevenueSource
  - EquipmentTypeSelectComponent
  - EquipmentUnitOptionsStore
  - LookupInitializerFacade
  - TariffFiltersComponent
  - TariffStore

COMPONENT_NAME: PricingTypeStore
TYPE: Store
PURPOSE: Global pricing-type lookup.
RESPONSIBILITIES:
  - Load and cache pricing types for tariff forms.
SOURCE: `projects/shared/src/core/state/pricing-type.store.ts`
CALLS:
  - TariffsService — fetch pricing types.
  - PricingTypeMapper — response conversion.
CALLED_BY:
  - LookupInitializerFacade
  - TariffDialogComponent
  - TariffStore

COMPONENT_NAME: EquipmentStore
TYPE: Store
PURPOSE: Paged, filtered equipment catalogue with create/update.
RESPONSIBILITIES:
  - Hold page index, page size, type filter and condition filters.
  - Load the current page and expose items, total and busy flags.
  - Create and update equipment units.
SOURCE: `projects/shared/src/core/state/equipment.store.ts`
CALLS:
  - EquipmentsCatalogueService — search, create, update.
  - EquipmentMapper — response/request conversion.
  - EquipmentTypeStore — resolve type names onto equipment.
CALLED_BY:
  - EquipmentDialogComponent
  - EquipmentListComponent

COMPONENT_NAME: EquipmentUnitLabelStore
TYPE: Cache
PURPOSE: Lazily resolves equipment ids to display labels and caches them.
RESPONSIBILITIES:
  - Batch-fetch missing ids and build `uid — model` labels.
  - Serve labels from cache for analytics tables.
SOURCE: `projects/shared/src/core/state/equipment-unit-label.store.ts`
CALLS:
  - EquipmentsCatalogueService — batch fetch.
CALLED_BY:
  - CustomerEquipmentBreakdownStore
  - EquipmentUnitRevenueSource

COMPONENT_NAME: EquipmentScanResolverService
TYPE: Service
PURPOSE: Resolves a scanned equipment UID to an available equipment item.
RESPONSIBILITIES:
  - Query available equipment by UID and return an exact match or null.
SOURCE: `projects/shared/src/core/state/equipment-scan-resolver.service.ts`
CALLS:
  - RentalsService — available-equipment search.
  - EquipmentSearchItemMapper — response conversion.
  - EquipmentTypeStore — enrich with type names.
CALLED_BY:
  - RentalEquipmentSectionComponent (create flow)

COMPONENT_NAME: TariffStore
TYPE: Store
PURPOSE: Tariff CRUD plus the cost-calculation and quote gateway used by every pricing surface.
RESPONSIBILITIES:
  - Load one page of tariffs by `TariffQuery` (status, equipment types, sort, paging) with server-side filtering; `refresh()` repeats the last query and steps back to the last page if the current one is gone.
  - Create, update, activate and deactivate tariffs.
  - Resolve and expose the special tariff id.
  - Proxy `calculateCost`, `createQuote` and `deleteQuote` to the backend.
SOURCE: `projects/shared/src/core/state/tariff.store.ts`
CALLS:
  - TariffsService — tariff CRUD, cost calculation, quotes.
  - TariffMapper — response/request conversion.
  - EquipmentTypeStore — resolve equipment-type names.
  - PricingTypeStore — resolve pricing-type names.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - LookupInitializerFacade
  - RentalCostCalculationStore
  - RentalPricingStore
  - RentalStore
  - ReturnEquipmentCostStore
  - TariffDialogComponent
  - TariffListComponent

COMPONENT_NAME: ManagedUserStore
TYPE: Store
PURPOSE: Administration of application users.
RESPONSIBILITIES:
  - List users; create, update, deactivate and reset passwords.
  - Let callers control error suppression through request options.
SOURCE: `projects/shared/src/core/state/managed-user.store.ts`
CALLS:
  - UsersService — user administration endpoints.
  - ManagedUserMapper — response/request conversion.
CALLED_BY:
  - BusinessAdministratorDialogComponent
  - BusinessProfileComponent
  - OperatorRevenueSource
  - OperatorSelectComponent
  - PointContactUserPickerComponent
  - StaffNameResolver
  - UserCreateDialogComponent
  - UserEditDialogComponent
  - UsersListComponent

COMPONENT_NAME: BusinessSettingsStore
TYPE: Store
PURPOSE: Feature store for the business-settings catalogue (business value plus per-point values), provided by `BusinessPageComponent` so both tabs share it.
RESPONSIBILITIES:
  - Load the whole list once (there is no single-setting read); expose loading / error / saving / per-key busy flags.
  - `change(key, {value, expectedVersion})` and `reset(setting)` send the loaded `version` as `expectedVersion` with `SUPPRESS_ERROR_NOTIFICATION` and replace the row with the returned view.
  - The catalogue is per client (the acting client comes from the session) and has 9 keys; currency, business location and time zone are client attributes, not settings. A key the backend does not return is not shown; a stale write answers `404 settings.key.not_editable`.
SOURCE: `projects/shared/src/core/state/business-settings.store.ts`
CALLS:
  - BusinessSettingsService — list, change, reset.
  - BusinessSettingMapper — response/request conversion.
  - BusinessCurrencyStore — `applyFrom()` after every load; every change or reset re-applies the currency symbol.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - BusinessPageComponent
  - BusinessSettingHistoryComponent
  - BusinessSettingListComponent
  - BusinessSettingPointsComponent
  - SettingValueDialogComponent

COMPONENT_NAME: OwnBusinessStore
TYPE: Store
PURPOSE: Root store for the administrator's own business (`GET`/`PUT /api/business`; the business comes from the access token).
RESPONSIBILITIES:
  - `load()` keeps the business and its `version`; `updateDetails()` resolves/creates the geo location then sends a full replace with the current administrator; `changeAdministrator()` sends the unchanged details with a new `administratorId`. Every PUT sends `expectedVersion` with `SUPPRESS_ERROR_NOTIFICATION`.
SOURCE: `projects/shared/src/core/state/own-business.store.ts`
CALLS:
  - ClientsService — `getOwnClient`, `editOwnClient`.
  - ClientMapper — `fromResponse`, `toOwnUpdateRequest`.
  - GeoService — location save and lookup.
  - GeoLocationLookupStore — location save and lookup.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - BusinessAdministratorDialogComponent
  - BusinessEditDialogComponent
  - BusinessPageComponent
  - BusinessProfileComponent

COMPONENT_NAME: BusinessCurrencyStore
TYPE: Store
PURPOSE: Root store holding the business currency display symbol, read once at startup and used for every on-screen amount.
RESPONSIBILITIES:
  - `load()` reads `app.business.currency-symbol` (`effectiveValue`, whose default follows the client currency) from the settings catalogue; failures are swallowed and leave the symbol empty.
  - `applyFrom(settings)` refreshes the symbol after the console reloads or edits a setting.
  - `MoneyPipe`, `FixedMoneyPipe` and `formatFixedMoney(value, locale, symbol)` render this symbol; `Money.currency` is no longer displayed. Printed documents keep the ISO code.
SOURCE: `projects/shared/src/core/state/business-currency.store.ts`
CALLS:
  - BusinessSettingsService — `getAll`.
  - BusinessSettingMapper — response conversion.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - AdminAppConfig
  - BusinessSettingsStore
  - CostBreakdownComponent
  - FixedMoneyPipe
  - MoneyPipe
  - OperatorAppConfig
  - OperatorCashCollectionComponent
  - OperatorFinanceReceiptComponent
  - OperatorShiftClosureComponent
  - PointMoneyMoveDialogComponent
  - PointMoneyMoveLauncher
  - RentalPriceControlComponent
  - ReportDamageSheetComponent
  - ShiftClosureDialogComponent
  - ShiftClosureStore

COMPONENT_NAME: BusinessSettingHistoryStore
TYPE: Store
PURPOSE: Paged change history of business settings, newest first, filtered by setting and period.
RESPONSIBILITIES:
  - Turn the picked days into the half-open instant range `[from 00:00, to + 1 day 00:00)`; page size at most 100.
  - Resolve author names with one `UsersService.list(ids)` call per page; an id the backend does not return (or a failed call) is shown as the id.
SOURCE: `projects/shared/src/core/state/business-setting-history.store.ts`
CALLS:
  - BusinessSettingsService — `getChanges`.
  - UsersService — `list(ids)`.
  - BusinessSettingMapper — `changeFromResponse`.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - BusinessPageComponent
  - BusinessSettingHistoryComponent

COMPONENT_NAME: TimeTravelStore
TYPE: Store
PURPOSE: Development-only simulated clock synchronized over SSE.
RESPONSIBILITIES:
  - Subscribe to the time-travel SSE stream and expose `serverTime` / `uiTime`.
  - Set and reset the simulated server time.
SOURCE: `projects/shared/src/core/state/time-travel.store.ts`
CALLS:
  - TimeTravelControllerService — set and reset the clock.
CALLED_BY:
  - AdminAppConfig
  - AppToolbarComponent
  - OperatorAppConfig
  - `time-travel-store.token.ts`

COMPONENT_NAME: TimeZoneStore
TYPE: Store
PURPOSE: Decides the time zone a moment is shown in: rental point, then business, then the working point.
RESPONSIBILITIES:
  - Hold the zones of the points and of the business; resolve `zoneFor(pointSlug)`.
  - Convert an instant to a calendar day and a picked day to an instant (`calendarDay`, `startOfDay`, `startOfNextDay`).
SOURCE: `projects/shared/src/core/state/time-zone.store.ts`
CALLS:
  - UserStore — `workingPointSlug`
CALLED_BY:
  - ZonedTimeFormatter
  - AnalyticsPageComponent
  - CurrentPointStore
  - PointAdminStore
  - OwnBusinessStore
  - OwnBusinessHistoryStore
  - BusinessSettingHistoryStore
  - ReturnEquipmentCostStore
  - RentalHistoryTabComponent
  - PointCashTabComponent
  - PointMoneyMoveDialogComponent
  - PointOperationsTabComponent
  - PointResultsTabComponent
  - PointsPageComponent
  - PointTransfersTabComponent

COMPONENT_NAME: TimeStore
TYPE: Store
PURPOSE: Single source of "now" for the whole UI.
RESPONSIBILITIES:
  - Return the simulated clock when time travel is enabled, otherwise the real clock.
SOURCE: `projects/shared/src/core/state/time.store.ts`
CALLS:
  - NONE
CALLED_BY:
  - PointCashTabComponent
  - PointMoneyMoveDialogComponent
  - PointOperationsTabComponent
  - PointResultsTabComponent
  - PointsPageComponent
  - PointTransfersTabComponent
  - RentalDetailPanelComponent
  - RentalEquipmentSectionComponent (detail flow)
  - ReturnEquipmentScreenComponent

COMPONENT_NAME: CustomerRatingService
TYPE: Service
PURPOSE: Customer rating lookup (stub — always returns the maximum rating).
RESPONSIBILITIES:
  - Return a rating for a customer id.
SOURCE: `projects/shared/src/core/state/customer-rating.service.ts`
CALLS:
  - NONE
CALLED_BY:
  - CustomerDetailComponent
  - RentalCustomerPanelComponent

COMPONENT_NAME: LookupInitializerFacade
TYPE: Utility
PURPOSE: Startup fan-out that warms the global lookup stores.
RESPONSIBILITIES:
  - Load equipment types, pricing types and the special tariff id per the supplied config.
  - Isolate each task so one failure cannot block the others.
SOURCE: `projects/shared/src/core/state/lookup-initializer.facade.ts`
CALLS:
  - EquipmentTypeStore — `load()`.
  - PricingTypeStore — `load()`.
  - TariffStore — `resolveSpecialTariff()`.
CALLED_BY:
  - AdminAppConfig
  - OperatorAppConfig

COMPONENT_NAME: OperatorRevenueSource
TYPE: Service
PURPOSE: Revenue report source keyed by operator.
RESPONSIBILITIES:
  - Load the operator revenue report and resolve operator display names.
SOURCE: `projects/shared/src/core/state/operator-revenue.source.ts`
CALLS:
  - AnalyticsService — operator revenue endpoint.
  - AnalyticsRevenueMapper — response conversion.
  - ManagedUserStore — operator names.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - AnalyticsPageComponent

COMPONENT_NAME: PointRevenueSource
TYPE: Service
PURPOSE: Revenue report source keyed by rental point (pick-up point); admin only.
RESPONSIBILITIES:
  - Load the point revenue report (accrued, paid, written-off) and resolve point names, closed points included.
SOURCE: `projects/shared/src/core/state/point-revenue.source.ts`
CALLS:
  - AnalyticsService — point revenue endpoint.
  - AnalyticsRevenueMapper — response conversion.
  - CurrentPointStore — point names.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - AnalyticsPageComponent

COMPONENT_NAME: EquipmentTypeRevenueSource
TYPE: Service
PURPOSE: Revenue report source keyed by equipment type.
RESPONSIBILITIES:
  - Load the equipment-type revenue report and resolve type names.
SOURCE: `projects/shared/src/core/state/equipment-type-revenue.source.ts`
CALLS:
  - AnalyticsService — equipment-type revenue endpoint.
  - AnalyticsRevenueMapper — response conversion.
  - EquipmentTypeStore — type names.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - AnalyticsPageComponent

COMPONENT_NAME: EquipmentUnitRevenueSource
TYPE: Service
PURPOSE: Revenue report source keyed by individual equipment unit; requires a type scope.
RESPONSIBILITIES:
  - Load the equipment-unit revenue report and resolve unit labels.
SOURCE: `projects/shared/src/core/state/equipment-unit-revenue.source.ts`
CALLS:
  - AnalyticsService — equipment revenue endpoint.
  - AnalyticsRevenueMapper — response conversion.
  - EquipmentUnitLabelStore — unit labels.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - AnalyticsPageComponent

COMPONENT_NAME: AccountNameResolver
TYPE: Service
PURPOSE: Resolves account ids to display names for history and author columns.
RESPONSIBILITIES:
  - Look up business users first and platform managers for the ids still unknown.
  - Return partial results when a lookup fails.
SOURCE: `projects/shared/src/core/state/account-name.resolver.ts`
CALLS:
  - UsersService — `list`
  - PlatformManagersService — `listPlatformManagers`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - AnalyticsRebuildDetailsStore
  - CatalogTransfersStore
  - ClientChangeHistoryStore
  - ClientExportsStore
  - ClientLimitHistoryStore
  - ClientRebuildsStore
  - UsageRecountDetailsStore
  - UsageRecountsStore

COMPONENT_NAME: ClientRegistryStore
TYPE: Store
PURPOSE: Client registry: searched list and the opened client.
RESPONSIBILITIES:
  - Search, filter and page the list.
  - Edit a client, saving its location first.
  - Change status and send a temporary password.
SOURCE: `projects/shared/src/core/state/client-registry.store.ts`
CALLS:
  - ClientsService — `getClient`, `changeClientStatus`, `sendClientTemporaryPassword`, `editClient`, `listClients`
  - GeoService — `saveLocation`
  - GeoLocationLookupStore — `put`
  - ClientMapper — `fromResponse`, `toStatusRequest`, `fromTemporaryPasswordResponse`, `toUpdateRequest`, `fromSummaryResponse`
  - PageMapper — `fromResponse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - ClientDetailsComponent
  - ClientFormDialogComponent
  - ClientsListComponent
  - ClientStatusDialogComponent

COMPONENT_NAME: CurrentPointStore
TYPE: Store
PURPOSE: Points available to the operator and the selected working point.
RESPONSIBILITIES:
  - Load the points and derive the current one from the user's settings.
  - Save a new selection through `ProfileStore`.
SOURCE: `projects/shared/src/core/state/current-point.store.ts`
CALLS:
  - RentalPointsService — `searchPoints`, `getPoint`
  - UserStore — `workingPointSlug`
  - ProfileStore — `saveWorkingPoint`
  - PointMapper — `fromResponse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - CustomerRentalListItemComponent
  - CustomerRentalsComponent
  - HomeReturnTabComponent
  - MoneyPointFieldComponent
  - OperatorAppConfig
  - OperatorCashCollectionComponent
  - OperatorCashComponent
  - OperatorLayoutComponent
  - OperatorShiftClosureComponent
  - OtherPointReturnTabComponent
  - pointInterceptor
  - PointRevenueSource
  - RentalActiveTabComponent
  - RentalCardComponent
  - RentalDetailComponent
  - RentalDetailPanelComponent
  - RentalEquipmentSectionComponent (detail flow)
  - RentalHistoryTabComponent
  - TopUpDialogComponent
  - WithdrawDialogComponent

COMPONENT_NAME: CustomerNameResolver
TYPE: Service
PURPOSE: Cache of customer names by id.
RESPONSIBILITIES:
  - Request each unknown id once and publish names as a signal.
SOURCE: `projects/shared/src/core/state/customer-name.resolver.ts`
CALLS:
  - CustomersService — `getById`
  - CustomerMapper — `fromResponse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - PointMovementsStore

COMPONENT_NAME: OperatingScopeStore
TYPE: Store
PURPOSE: Flag that the backend reported no operating scope for the user.
RESPONSIBILITIES:
  - Return true only for the first report so that one warning is shown.
SOURCE: `projects/shared/src/core/state/operating-scope.store.ts`
CALLS:
  - NONE
CALLED_BY:
  - errorInterceptor
  - OperatorCashCollectionComponent
  - OperatorCashComponent
  - OperatorLayoutComponent
  - OperatorShiftClosureComponent

COMPONENT_NAME: PlatformManagerStore
TYPE: Store
PURPOSE: Platform manager accounts.
RESPONSIBILITIES:
  - Load, create and deactivate managers.
SOURCE: `projects/shared/src/core/state/platform-manager.store.ts`
CALLS:
  - PlatformManagersService — `listPlatformManagers`, `createPlatformManager`, `deactivatePlatformManager`
  - PlatformManagerMapper — `fromResponse`, `toCreateRequest`, `fromCreationResponse`
CALLED_BY:
  - ManagerCreateDialogComponent
  - ManagersListComponent

### Feature-scoped stores (provided on a parent component)

COMPONENT_NAME: CustomerStore
TYPE: Store
PURPOSE: Single-customer load and write.
RESPONSIBILITIES:
  - Load a customer by id; create and update customers.
SOURCE: `projects/shared/src/core/state/customer.store.ts`
CALLS:
  - CustomersService — get, create, update.
  - CustomerMapper — response/request conversion.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - CustomerCreateDialogComponent
  - CustomerCreateInlineFormComponent
  - CustomerDetailComponent
  - CustomerLayoutStore
  - CustomerProfileComponent

COMPONENT_NAME: CustomerListStore
TYPE: Store
PURPOSE: Debounced phone-number customer search backing every customer autocomplete.
RESPONSIBILITIES:
  - Normalize the query to digits, require a minimum length and debounce it.
  - Expose results and loading state from an `rxResource`.
SOURCE: `projects/shared/src/core/state/customer-list.store.ts`
CALLS:
  - CustomersService — search by phone.
  - CustomerMapper — search-response conversion.
CALLED_BY:
  - CustomerListComponent
  - CustomerSearchInputComponent
  - RentalFilterComponent
  - TransactionFilterComponent

COMPONENT_NAME: CustomerFinanceStore
TYPE: Store
PURPOSE: Customer balance plus deposit and withdrawal commands.
RESPONSIBILITIES:
  - Load and refresh the balance for the current customer.
  - Record deposits and withdrawals.
SOURCE: `projects/shared/src/core/state/customer-finance.store.ts`
CALLS:
  - FinanceService — balances, deposit, withdrawal.
  - BalanceMapper — balance conversion.
  - CustomerFinanceMapper — request construction.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - CustomerAccountComponent
  - CustomerDetailComponent
  - CustomerLayoutStore
  - RentalAgreementComponent
  - RentalCreateComponent
  - RentalDetailComponent
  - RentalDetailPageComponent
  - RentalDetailRefreshFacade
  - RentalListComponent
  - RentalStep2Component
  - RentalStore
  - RentalValidationStore
  - ReturnEquipmentScreenComponent
  - TopUpDialogComponent
  - WithdrawDialogComponent

COMPONENT_NAME: CustomerLayoutStore
TYPE: Store
PURPOSE: Facade binding the customer profile route to its child stores.
RESPONSIBILITIES:
  - Initialize customer and finance state from the route id.
  - Re-expose customer, balance and a combined loading flag.
SOURCE: `projects/shared/src/core/state/customer-layout.store.ts`
CALLS:
  - CustomerStore — load the customer.
  - CustomerFinanceStore — load the balance.
CALLED_BY:
  - CustomerAccountComponent
  - CustomerDetailComponent
  - CustomerPenaltiesComponent
  - CustomerProfileComponent
  - CustomerRentalsComponent
  - CustomerTransactionsStore

COMPONENT_NAME: CustomerTransactionsStore
TYPE: Store
PURPOSE: Paged transaction history for one customer.
RESPONSIBILITIES:
  - Load and page the customer's transactions; invalidate after a balance change.
SOURCE: `projects/shared/src/core/state/customer-transactions.store.ts`
CALLS:
  - TransactionMapper — item conversion.
  - CustomerLayoutStore — the active customer id.
CALLED_BY:
  - CustomerAccountComponent
  - CustomerDetailComponent
  - CustomerTransactionsComponent

COMPONENT_NAME: RentalStore
TYPE: Store
PURPOSE: The rental aggregate — draft composition, lifecycle transitions and detail state for create, detail, agreement and return flows.
RESPONSIBILITIES:
  - Hold customer, equipment items, duration, price mode, discount and fixed price.
  - Expose derived lifecycle state (draft, awaiting signature, active, debt, overdue) and monetary totals.
  - Save the draft, send to signing, cancel signing, cancel the rental and write off debt.
  - Add equipment to an active rental, update pricing, return equipment and confirm the return against a quote.
  - Track the equipment selection used by the return flow.
  - Return lookup mode (`useReturnLookup(customerId)`, `isOtherPointRental`): another point's rental is loaded through `getReturnableRentals({ customerId })` instead of `getRentalById` (404 there), so the detail screen and `refreshAll()` work unchanged.
SOURCE: `projects/shared/src/core/state/rental.store.ts`
CALLS:
  - RentalsService — rental lifecycle endpoints.
  - CustomersService — customer hydration.
  - BatchRentalPropertyStore — batch customer and equipment resolution for detail load.
  - CustomerFinanceStore — balance refresh after money moves.
  - TariffStore — special tariff id for pricing requests.
  - RentalMapper — rental request construction.
  - RentalDashboardMapper — detail state, return and pricing requests.
  - CustomerMapper — customer conversion.
  - makeMoney — monetary fields.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - AddEquipmentDialogComponent
  - RentalActionButtonsComponent
  - RentalAgreementComponent
  - RentalCostCalculationStore
  - RentalCostFooterComponent
  - RentalCostSectionComponent
  - RentalCreateComponent
  - RentalCustomerPanelComponent
  - RentalDamageReportsSectionComponent
  - RentalDetailComponent
  - RentalDetailPageComponent
  - RentalDetailPanelComponent
  - RentalDetailRefreshFacade
  - RentalDetailSummaryComponent
  - RentalDurationControlComponent
  - RentalEquipmentSectionComponent (create flow)
  - RentalEquipmentSectionComponent (detail flow)
  - RentalListComponent
  - RentalPeriodSectionComponent
  - RentalPricingStore
  - RentalStep1Component
  - RentalStep2Component
  - RentalTransactionsSectionComponent
  - RentalTransactionsStore
  - RentalValidationStore
  - ReturnEquipmentCostStore
  - ReturnEquipmentScreenComponent

COMPONENT_NAME: BatchRentalPropertyStore
TYPE: Store
PURPOSE: Batch resolver for the customer and equipment units referenced by a rental.
RESPONSIBILITIES:
  - Fetch one customer and a batch of equipment units in parallel.
  - Expose the combined result plus loading and error flags.
SOURCE: `projects/shared/src/core/state/batch-rental-property.store.ts`
CALLS:
  - CustomersService — customer by id.
  - EquipmentsCatalogueService — batch equipment fetch.
  - CustomerMapper — customer conversion.
  - EquipmentSearchItemMapper — equipment conversion.
CALLED_BY:
  - RentalAgreementComponent
  - RentalCreateComponent
  - RentalDetailComponent
  - RentalDetailPageComponent
  - RentalListComponent
  - RentalStore

COMPONENT_NAME: RentalValidationStore
TYPE: Store
PURPOSE: Derived-only store answering whether the rental can proceed.
RESPONSIBILITIES:
  - Compute the projected balance, balance sufficiency, shortfall and `canProceed`.
SOURCE: `projects/shared/src/core/state/rental-validation.store.ts`
CALLS:
  - RentalStore — rental draft state.
  - RentalCostCalculationStore — the current estimate.
  - CustomerFinanceStore — the customer balance.
  - makeMoney — monetary fields.
CALLED_BY:
  - RentalBalanceWarningComponent
  - RentalCostFooterComponent
  - RentalCreateComponent
  - RentalStep2Component

COMPONENT_NAME: RentalCostCalculationStore
TYPE: Store
PURPOSE: Debounced live cost estimation for the current rental composition.
RESPONSIBILITIES:
  - Recompute the estimate when equipment, duration or pricing change (300 ms debounce).
  - Expose per-unit breakdowns, returned totals, final-cost flag and busy state.
SOURCE: `projects/shared/src/core/state/rental-cost-calculation.store.ts`
CALLS:
  - TariffStore — `calculateCost()`.
  - RentalStore — draft composition.
  - CostCalculationMapper — request/response conversion.
  - makeMoney — `makeMoney()`
CALLED_BY:
  - RentalCostFooterComponent
  - RentalCostSectionComponent
  - RentalCreateComponent
  - RentalDetailComponent
  - RentalDetailPageComponent
  - RentalDetailPanelComponent
  - RentalDetailSummaryComponent
  - RentalEquipmentSectionComponent (create flow)
  - RentalEquipmentSectionComponent (detail flow)
  - RentalListComponent
  - RentalPricingStore
  - RentalValidationStore

COMPONENT_NAME: RentalPricingStore
TYPE: Store
PURPOSE: Backs the change-price sheet on an active rental.
RESPONSIBILITIES:
  - Hold the pricing draft and quote it live.
  - Submit the pricing change through the rental aggregate.
SOURCE: `projects/shared/src/core/state/rental-pricing.store.ts`
CALLS:
  - RentalStore — `updatePricing()`.
  - TariffStore — `calculateCost()`.
  - RentalCostCalculationStore — returned items and totals.
  - CostCalculationMapper — request/response conversion.
CALLED_BY:
  - ChangePriceSheetComponent

COMPONENT_NAME: ReturnEquipmentCostStore
TYPE: Store
PURPOSE: Drives the quote-based settlement of an equipment return.
RESPONSIBILITIES:
  - Estimate the cost of the selected items live, then switch to quote mode.
  - Create and delete server-side cost quotes.
  - Expose the held amount, per-equipment breakdown and the settlement (refund or charge).
SOURCE: `projects/shared/src/core/state/return-equipment-cost.store.ts`
CALLS:
  - TariffStore — `calculateCost()`, `createQuote()`, `deleteQuote()`.
  - RentalStore — the rental and its selection.
  - FinanceService — transaction history for the held amount.
  - CostCalculationMapper — request/response conversion.
  - TransactionMapper — latest hold amount.
  - makeMoney — `makeMoney()`
CALLED_BY:
  - ReturnEquipmentScreenComponent

COMPONENT_NAME: RentalTransactionsStore
TYPE: Store
PURPOSE: Transactions attached to the current rental.
RESPONSIBILITIES:
  - Load rental-sourced transactions and expose the reserved amount and outstanding debt.
  - Surface a typed error and its localized message.
SOURCE: `projects/shared/src/core/state/rental-transactions.store.ts`
CALLS:
  - FinanceService — transaction history filtered by rental source.
  - RentalStore — the active rental id.
  - TransactionMapper — item conversion and hold amount.
  - ApiErrorParser — typed error.
  - makeMoney — `makeMoney()`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - RentalCostSectionComponent
  - RentalCreateComponent
  - RentalDetailComponent
  - RentalDetailPageComponent
  - RentalDetailRefreshFacade
  - RentalDetailSummaryComponent
  - RentalListComponent
  - RentalReservedPanelComponent
  - RentalTransactionsSectionComponent

COMPONENT_NAME: RentalDetailRefreshFacade
TYPE: Utility
PURPOSE: One entry point for refreshing everything shown on a rental screen.
RESPONSIBILITIES:
  - Refresh the rental, its transactions, the customer balance and damage reports together.
  - Expose a combined `isRefreshing` flag.
SOURCE: `projects/shared/src/core/state/rental-detail-refresh.facade.ts`
CALLS:
  - RentalStore — reload the rental detail.
  - RentalTransactionsStore — reload transactions.
  - CustomerFinanceStore — refresh the balance.
  - DamageReportStore — reload damage reports (optional).
CALLED_BY:
  - AddEquipmentDialogComponent
  - ChangePriceSheetComponent
  - RentalActionButtonsComponent
  - RentalCostSectionComponent
  - RentalCreateComponent
  - RentalDetailComponent
  - RentalEquipmentSectionComponent (detail flow)
  - RentalStep2Component
  - ReturnEquipmentScreenComponent

COMPONENT_NAME: RentalListStore
TYPE: Store
PURPOSE: Operator dashboard lists — active rentals and history.
RESPONSIBILITIES:
  - Load active rentals and date/filter-scoped history, narrowed by the `pointSlug` query param the operator tabs pass from `CurrentPointStore.currentSlug()` (`GET /api/rentals` ignores `X-Point-Slug`; without `pointSlug` it spans the whole business).
  - Enrich summaries with customer and equipment names; carry `pickUpPointSlug` and each item's `returnPointSlug` so cards can label items returned at another point.
  - Write off debt with in-flight tracking per rental id.
SOURCE: `projects/shared/src/core/state/rental-list.store.ts`
CALLS:
  - RentalsService — rental search and debt write-off.
  - CustomersService — batch customer fetch.
  - EquipmentsCatalogueService — batch equipment fetch.
  - RentalDashboardMapper — list-item construction.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - RentalActiveTabComponent
  - RentalDashboardComponent
  - RentalHistoryCardListComponent
  - RentalHistoryTabComponent

COMPONENT_NAME: RentalSearchStore
TYPE: Store
PURPOSE: Paged rental search for admin and the customer rentals tab.
RESPONSIBILITIES:
  - Run a paged, filtered rental query and expose rows, total and page state; `pointSlug` is optional (admin point filter, `?point=` in the URL). The customer rentals tab stays business-wide in both apps.
  - Enrich rows with customer and equipment data, degrading to un-enriched rows on failure.
SOURCE: `projects/shared/src/core/state/rental-search.store.ts`
CALLS:
  - RentalsService — rental search.
  - EquipmentsCatalogueService — batch equipment fetch.
  - CustomersService — batch customer fetch.
  - RentalMapper — summary conversion.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - CustomerDetailComponent
  - CustomerRentalsComponent
  - RentalListComponent

COMPONENT_NAME: RentalLookupStore
TYPE: Store
PURPOSE: Resolves a scanned equipment UID to the active rental holding it.
RESPONSIBILITIES:
  - Query active rentals by equipment UID at the operator's working point (`pointSlug`) and expose found id or not-found.
SOURCE: `projects/shared/src/core/state/rental-lookup.store.ts`
CALLS:
  - RentalsService — active rental search by equipment UID.
CALLED_BY:
  - HomeReturnTabComponent

COMPONENT_NAME: ReturnableRentalLookupStore
TYPE: Store
PURPOSE: Return lookup across points — finds open rentals by scanned UID or customer.
RESPONSIBILITIES:
  - Call `GET /api/rentals/returnables` with exactly one key (`equipmentUid` or `customerId`); outcome `found` / `empty` / `notFound` (404).
  - Toast other refusals (422 `rental.return.point_not_accepting`, 409 `scope.not_established`) via the resolver; request sent with `suppressErrorNotification()`.
SOURCE: `projects/shared/src/core/state/returnable-rental-lookup.store.ts`
CALLS:
  - RentalsService — `getReturnableRentals`.
  - ReturnableRentalMapper — response → `ReturnableRental`.
  - NotificationService — refusal toasts.
  - ApiErrorParser — refusal toasts.
  - ErrorMessageResolver — refusal toasts.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - OtherPointReturnTabComponent

COMPONENT_NAME: RentalSignatureStore
TYPE: Store
PURPOSE: Signature summary and signed-agreement PDF download for a rental.
RESPONSIBILITIES:
  - Load the signature summary.
  - Download the signed agreement PDF and report failures.
SOURCE: `projects/shared/src/core/state/rental-signature.store.ts`
CALLS:
  - AgreementsService — signature summary and PDF download.
  - AgreementSignatureMapper — summary conversion.
  - NotificationService — download failure toast.
  - ApiErrorParser — localized failure copy.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - RentalAgreementDownloadComponent
  - RentalDetailComponent
  - RentalDetailPageComponent
  - RentalDetailPanelComponent
  - RentalListComponent

COMPONENT_NAME: AgreementSigningStore
TYPE: Store
PURPOSE: Loads the rental agreement text and submits the captured signature.
RESPONSIBILITIES:
  - Fetch the rendered agreement for a rental.
  - Submit the signature PNG together with the rental version.
SOURCE: `projects/shared/src/core/state/agreement-signing.store.ts`
CALLS:
  - AgreementsService — rental agreement, sign.
  - AgreementTemplateMapper — agreement conversion.
  - AgreementSignatureMapper — created-signature conversion.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - RentalAgreementComponent

COMPONENT_NAME: AgreementTemplateStore
TYPE: Store
PURPOSE: Agreement template administration.
RESPONSIBILITIES:
  - List, sort, fetch, create, update, activate and delete templates.
  - Load substitution variables and render a PDF preview.
  - Track per-template busy ids.
SOURCE: `projects/shared/src/core/state/agreement-template.store.ts`
CALLS:
  - AgreementsService — template CRUD, variables, preview.
  - AgreementTemplateMapper — response/request conversion.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - AgreementDialogComponent
  - AgreementListComponent

COMPONENT_NAME: DamageReportStore
TYPE: Store
PURPOSE: Paged damage-report search shared by admin history, the rental screen and the customer penalties tab.
RESPONSIBILITIES:
  - Run a paged, filtered search and expose rows, total and page state.
  - Enrich rows with customer references.
  - Expose pending-penalty flags used as a rental warning.
SOURCE: `projects/shared/src/core/state/damage-report.store.ts`
CALLS:
  - MaintenanceService — damage-report search.
  - CustomersService — batch customer fetch.
  - DamageReportMapper — summary conversion.
  - PageMapper — page envelope conversion.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - CustomerPenaltiesComponent
  - DamageReportHistoryComponent
  - RentalDamageReportsSectionComponent
  - RentalDetailComponent
  - RentalDetailPageComponent
  - RentalDetailRefreshFacade
  - RentalListComponent

COMPONENT_NAME: DamageReportDetailStore
TYPE: Store
PURPOSE: Single damage report with equipment names resolved.
RESPONSIBILITIES:
  - Load one report and enrich its items with equipment labels.
  - Expose a typed error for the detail screen.
SOURCE: `projects/shared/src/core/state/damage-report-detail.store.ts`
CALLS:
  - MaintenanceService — damage report by id.
  - EquipmentsCatalogueService — batch equipment fetch.
  - DamageReportMapper — response conversion.
  - ApiErrorParser — typed error.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - DamageReportDetailComponent

COMPONENT_NAME: DamageReportCreateStore
TYPE: Store
PURPOSE: Registers a damage report from the operator bottom sheet.
RESPONSIBILITIES:
  - Submit the report with an idempotency key and expose the saving flag.
SOURCE: `projects/shared/src/core/state/damage-report-create.store.ts`
CALLS:
  - MaintenanceService — register damage report.
  - DamageReportMapper — request/response conversion.
CALLED_BY:
  - ReportDamageSheetComponent

COMPONENT_NAME: TransactionSearchStore
TYPE: Store
PURPOSE: Paged transaction search for the admin transaction history.
RESPONSIBILITIES:
  - Run a paged, filtered query and expose rows, total and page state.
  - Enrich rows with customer references.
SOURCE: `projects/shared/src/core/state/transaction-search.store.ts`
CALLS:
  - FinanceService — transaction search.
  - CustomersService — batch customer fetch.
  - TransactionMapper — summary conversion.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - TransactionHistoryComponent

COMPONENT_NAME: TransactionDetailsStore
TYPE: Store
PURPOSE: Single transaction with its customer and operator resolved.
RESPONSIBILITIES:
  - Load the transaction, its customer and the acting operator.
  - Degrade gracefully when either lookup fails and toast a top-level failure.
SOURCE: `projects/shared/src/core/state/transaction-details.store.ts`
CALLS:
  - FinanceService — transaction details.
  - CustomersService — customer by id.
  - UsersService — operator by id.
  - TransactionMapper — details conversion.
  - NotificationService — failure reporting.
  - ApiErrorParser — failure reporting.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - TransactionDetailsPageComponent

COMPONENT_NAME: EquipmentSearchStore
TYPE: Store
PURPOSE: Debounced availability search used while composing a rental.
RESPONSIBILITIES:
  - Debounce the query, require a minimum length and expose results.
  - Track the applied query for highlighting.
SOURCE: `projects/shared/src/core/state/equipment-search.store.ts`
CALLS:
  - RentalsService — available-equipment search.
  - EquipmentSearchItemMapper — response conversion.
  - EquipmentTypeStore — enrich with type names.
CALLED_BY:
  - RentalEquipmentSectionComponent (create flow)

COMPONENT_NAME: EquipmentUnitOptionsStore
TYPE: Store
PURPOSE: Equipment-unit options for the analytics unit selector.
RESPONSIBILITIES:
  - Load units for a given type slug as select options.
SOURCE: `projects/shared/src/core/state/equipment-unit-options.store.ts`
CALLS:
  - EquipmentsCatalogueService — equipment search.
  - EquipmentMapper — response conversion.
  - EquipmentTypeStore — resolve type names.
CALLED_BY:
  - EquipmentUnitSelectComponent

COMPONENT_NAME: AnalyticsRevenueStore
TYPE: Store
PURPOSE: Revenue report state machine over the pluggable report sources.
RESPONSIBILITIES:
  - Select the active report source, query and metric.
  - Expose buckets, totals, dimension keys, unattributed values and a typed error.
SOURCE: `projects/shared/src/core/state/analytics-revenue.store.ts`
CALLS:
  - ApiErrorParser — typed error.
  - makeMoney — monetary fields.
CALLED_BY:
  - RevenueReportPanelComponent

COMPONENT_NAME: CustomerAnalyticsStore
TYPE: Store
PURPOSE: Customer analytics summary plus the ranked-spend list.
RESPONSIBILITIES:
  - Load the summary and the paged, sorted spend list for a date range.
  - Enrich spend rows with customer references.
  - Expose separate typed errors for summary and list.
SOURCE: `projects/shared/src/core/state/customer-analytics.store.ts`
CALLS:
  - AnalyticsService — customer summary and ranked customers.
  - CustomersService — batch customer fetch.
  - AnalyticsCustomerMapper — response conversion.
  - ApiErrorParser — typed errors.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - CustomerAnalyticsPanelComponent

COMPONENT_NAME: CustomerEquipmentBreakdownStore
TYPE: Store
PURPOSE: Per-customer equipment revenue breakdown (drill-down target).
RESPONSIBILITIES:
  - Load the breakdown for a customer and range.
  - Resolve equipment-type and equipment-unit display names.
SOURCE: `projects/shared/src/core/state/customer-equipment-breakdown.store.ts`
CALLS:
  - AnalyticsService — customer equipment breakdown.
  - CustomersService — batch customer fetch.
  - AnalyticsCustomerMapper — response conversion.
  - EquipmentTypeStore — type names.
  - EquipmentUnitLabelStore — unit labels.
  - ApiErrorParser — typed error.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - CustomerEquipmentBreakdownComponent

COMPONENT_NAME: PointMoneyOverviewStore
TYPE: Store
PURPOSE: Business-wide point positions and the current business month's period results for the admin points list.
RESPONSIBILITIES:
  - Load positions and month results in parallel with independent loading/failure flags (latest request wins).
  - Index positions by slug and expose backend totals per kind (never summed in the UI).
SOURCE: `projects/shared/src/core/state/point-money-overview.store.ts`
CALLS:
  - PointFinanceService — `getPositions()`, `getResults(period)`.
  - PointLedgerUnavailableNotifier — `notify`
CALLED_BY:
  - PointListViewStore
  - PointsPageComponent

COMPONENT_NAME: PointListViewStore
TYPE: Store
PURPOSE: View state of the admin `/points` list page.
RESPONSIBILITIES:
  - Orchestrate the three page requests (registry, positions, month results) from one `load(now)`.
  - Join registry points with positions into `PointMoneyRow[]` (em-dash for unknown money), hide `PERMANENTLY_CLOSED` rows unless "Show closed points" is on, count hidden rows, and build the summary-card view model with the localized month name.
SOURCE: `projects/shared/src/core/state/point-list-view.store.ts`
CALLS:
  - PointAdminStore — `load()`, `points()`, `loading()`.
  - PointMoneyOverviewStore — `load()`, positions and results signals.
  - BusinessPeriod — current month to date, month name.
CALLED_BY:
  - PointsPageComponent

COMPONENT_NAME: PointPositionsStore
TYPE: Store
PURPOSE: Positions (CASH, CARD_TERMINAL, BANK) of the point viewed on `/points/:slug/**`.
RESPONSIBILITIES:
  - `load(slug)` / `refresh()` from the business-wide positions overview filtered to one slug (no single-point read exists); `null` = unknown (em-dash).
  - `applyPosition(kind, amount)` patches a position from a command response until the next successful fetch.
SOURCE: `projects/shared/src/core/state/point-positions.store.ts`
CALLS:
  - PointFinanceService — `getPositions()`.
  - PointLedgerUnavailableNotifier — `notify`
CALLED_BY:
  - PointCashTabComponent
  - PointDetailPageComponent
  - PointMoneyMoveDialogComponent
  - PointMoneyRefreshFacade
  - PointTransfersTabComponent

COMPONENT_NAME: PointMoneyRefreshFacade
TYPE: Store
PURPOSE: Host-scoped "point money changed" notifier.
RESPONSIBILITIES:
  - `notifyChanged()` refreshes `PointPositionsStore` and bumps `revision`; mounted tab lists reload on a new revision.
SOURCE: `projects/shared/src/core/state/point-money-refresh.facade.ts`
CALLS:
  - PointPositionsStore — `refresh()`.
CALLED_BY:
  - PointCashTabComponent
  - PointDetailPageComponent
  - PointOperationsTabComponent
  - PointResultsTabComponent
  - PointTransfersTabComponent

COMPONENT_NAME: StaffNameResolver
TYPE: Store
PURPOSE: Resolves finance `recordedBy` user ids to staff names (admin only).
RESPONSIBILITIES:
  - `ensureLoaded()` loads `GET /api/auth/users` once (suppressed, silent on failure); `nameFor(id)` → display name, else username, else "Unknown user" — never the raw id.
SOURCE: `projects/shared/src/core/state/staff-name.resolver.ts`
CALLS:
  - ManagedUserStore — `users()`, `loading()`, `load(options)`.
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - PointDetailPageComponent
  - PointMovementsStore

COMPONENT_NAME: PointMovementsStore
TYPE: Store
PURPOSE: One paged, period-bounded, single-position point-movement query (one instance per consumer tab).
RESPONSIBILITIES:
  - `configure()`, `setPosition()` / `setPeriod()` / `setOrder()` / `setKinds()` (reset to page 0), `loadPage()`, `reload()`; latest load wins; never sends a period rejected by `PointPeriodRule`; size ≤ 100; sort only by `recordedAt`.
  - Expose rows with resolved `recordedByName`; optional client-side `notBefore` filter.
  - Optional `accumulate` mode: `loadMore()` appends the next page, `hasMore` stops once a row older than `notBefore` is loaded (newest-first), `reload()` restarts at page 0.
SOURCE: `projects/shared/src/core/state/point-movements.store.ts`
CALLS:
  - PointFinanceService — `getMovements(query)`.
  - StaffNameResolver — `ensureLoaded()`, `nameFor()`.
  - PointLedgerUnavailableNotifier — `notify`
  - CustomerNameResolver — `nameFor`, `ensureLoaded`
  - PointPeriodRule — `validate`
CALLED_BY:
  - PointCashTabComponent
  - PointOperationsTabComponent
  - PointTransfersTabComponent

COMPONENT_NAME: PointResultsStore
TYPE: Store
PURPOSE: Period results of one point (single `_state` signal) and the derived figure list for the Results tab.
RESPONSIBILITIES:
  - `configure(slug, period)`, `setPeriod()`, `reload()`; latest load wins; never sends a period rejected by `PointPeriodRule`; `PointLedgerUnavailableError` → one warning toast.
SOURCE: `projects/shared/src/core/state/point-results.store.ts`
CALLS:
  - PointFinanceService — `getResults(period, slug)`.
  - PointLedgerUnavailableNotifier — `notify`
  - PointPeriodRule — `validate`
CALLED_BY:
  - PointResultsTabComponent
  - PointTransfersTabComponent

COMPONENT_NAME: RunningShiftStore
TYPE: Store
PURPOSE: The point's running cash shift (feature-scoped; admin Cash tab now, operator screens and shift closure later).
RESPONSIBILITIES:
  - State `{ pointSlug, shift: RunningShift | null, state: loading | running | none | failed }`; `load(pointSlug | null)` (`null` = operator) and `refresh()` (no loading flash).
  - "No running shift" → `none`; any other failure → standard error notification and `failed`.
SOURCE: `projects/shared/src/core/state/running-shift.store.ts`
CALLS:
  - PointFinanceService — `getCurrentShift()`.
  - ApiErrorParser — `parse`
  - ErrorMessageResolver — `resolve`
  - NotificationService — `error`
CALLED_BY:
  - OperatorCashCollectionComponent
  - OperatorCashComponent
  - OperatorShiftClosureComponent
  - PointCashTabComponent

COMPONENT_NAME: PointMoneyActionAvailability
TYPE: Utility
PURPOSE: Pure "may this money button be used" rules (convenience only; the backend decides).
RESPONSIBILITIES:
  - `collection(status, cash, shiftState)`: no running shift → `HIDDEN`; point not ACTIVE → `POINT_NOT_ACTIVE`; unknown → `UNKNOWN`; ≤ 0 → `NOTHING_TO_MOVE`.
  - `settlement(status, terminal)`: refused only at PERMANENTLY_CLOSED → `POINT_PERMANENTLY_CLOSED`; unknown / ≤ 0 as above.
  - `closeShift(shiftState)`: enabled while a shift runs, else `HIDDEN`.
SOURCE: `projects/shared/src/shared/utils/point-money-action-availability.ts`
CALLS:
  - NONE
CALLED_BY:
  - OperatorCashComponent
  - PointCashTabComponent
  - PointTransfersTabComponent

COMPONENT_NAME: AmountValidators
TYPE: Utility
PURPOSE: Reusable money-amount and date validators.
RESPONSIBILITIES:
  - `maxAmountValidator(max)` (`maxAmount` error, re-bindable), `moneyAmountValidators(max)` (required, >= 0.01, two decimals, ceiling), `notFutureDateValidator(today)` (`futureDate` error). `maxWithdrawAmountValidator` delegates to `maxAmountValidator`.
SOURCE: `projects/shared/src/shared/validators/amount-validators.ts`
CALLS:
  - maxDecimalPlacesValidator — used
CALLED_BY:
  - `amount-validators.ts`
  - `max-amount.validator.ts`
  - OperatorCollectionFormComponent
  - PointMoneyMoveDialogComponent
  - ShiftCountFormComponent

COMPONENT_NAME: ShiftBreakdownComponent
TYPE: Gateway
PURPOSE: Dumb breakdown of a running shift: opening, one line per movement kind, expected cash.
RESPONSIBILITIES:
  - Render `RunningShift` as delivered (no arithmetic); signed kind totals green / red; `prominentExpected` enlarges the expected line.
SOURCE: `projects/shared/src/shared/components/shift-breakdown/shift-breakdown.component.ts`
CALLS:
  - FixedMoneyPipe — rendered in the template
  - POINT_MOVEMENT_KIND_LABELS — helper
CALLED_BY:
  - OperatorShiftCardComponent
  - PointCashCardComponent

COMPONENT_NAME: AnalyticsRebuildDetailsStore
TYPE: Store
PURPOSE: One reporting rebuild, polled while it runs.
RESPONSIBILITIES:
  - Poll until the rebuild finishes.
  - Resolve the initiator's name.
SOURCE: `projects/shared/src/core/state/analytics-rebuild-details.store.ts`
CALLS:
  - AnalyticsService — `getAnalyticsRebuild`
  - AccountNameResolver — `resolve`, `get`
  - ErrorMessageResolver — `resolve`
  - AnalyticsRebuildMapper — `fromDetailsResponse`
  - ApiErrorParser — `parse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - RebuildDetailsComponent

COMPONENT_NAME: BusinessRegistrationStore
TYPE: Store
PURPOSE: State of a business registration, the same for the public sign-up and a platform manager.
RESPONSIBILITIES:
  - Suggest and check a slug.
  - Register the business.
SOURCE: `projects/shared/src/core/state/business-registration.store.ts`
CALLS:
  - BusinessRegistrationApi — `suggestSlug`, `checkSlug`, `register`; the page provides the public or the platform implementation
CALLED_BY:
  - ClientRegistrationComponent
  - ClientRegisterComponent
  - RegistrationFormComponent

COMPONENT_NAME: BusinessRegistrationApi
TYPE: Utility
PURPOSE: Contract of the calls a business registration needs; `PublicBusinessRegistrationApi` uses `/api/public/clients`, `PlatformBusinessRegistrationApi` uses `/api/platform/clients`.
RESPONSIBILITIES:
  - Give both entry points the same domain types; the platform implementation builds the app addresses itself and reports TAKEN and RESERVED slugs as unavailable and a 400 as a malformed slug.
SOURCE: `projects/shared/src/core/api/business-registration/`
CALLS:
  - ClientsService — `suggestBusinessSlug`, `checkBusinessSlug`, `registerBusiness`, `suggestClientSlug`, `checkClientSlug`, `registerClient`
  - BusinessRegistrationMapper — `toRequest`, `fromSlugAvailability`, `fromSlugCheck`, `fromResponse`, `fromClientResponse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - BusinessRegistrationStore

COMPONENT_NAME: CatalogTransfersStore
TYPE: Store
PURPOSE: Filtered, paged catalogue transfer history.
RESPONSIBILITIES:
  - Load, filter and page records with resolved author names.
  - Purge records before a date.
SOURCE: `projects/shared/src/core/state/catalog-transfers.store.ts`
CALLS:
  - ClientsService — `purgeCatalogTransfers`, `listCatalogTransfers`
  - AccountNameResolver — `resolve`, `get`
  - ErrorMessageResolver — `resolve`
  - CatalogTransferMapper — `toFilterParams`, `fromResponse`
  - PageMapper — `fromResponse`
  - ApiErrorParser — `parse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - CatalogTransfersListComponent
  - CatalogTransfersPurgeDialogComponent

COMPONENT_NAME: OwnBusinessHistoryStore
TYPE: Store
PURPOSE: Paged change history of the caller's own business, filtered by kind and period.
RESPONSIBILITIES:
  - Load a page (`GET /api/business/changes`) and resolve authors and handed-over administrators to user names.
SOURCE: `projects/shared/src/core/state/own-business-history.store.ts`
CALLS:
  - ClientsService — `listOwnClientChanges`
  - UsersService — `list`
  - ClientChangeMapper — `fromResponse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - BusinessHistoryComponent

COMPONENT_NAME: ClientChangeHistoryStore
TYPE: Store
PURPOSE: Paged change history of one client.
RESPONSIBILITIES:
  - Load and page changes with resolved author names.
SOURCE: `projects/shared/src/core/state/client-change-history.store.ts`
CALLS:
  - ClientsService — `listClientChanges`
  - AccountNameResolver — `resolve`, `get`
  - ClientChangeMapper — `fromResponse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - ClientChangeHistoryComponent

COMPONENT_NAME: ClientExportsStore
TYPE: Store
PURPOSE: Data exports of the own business or, with a slug, of a client.
RESPONSIBILITIES:
  - Load exports with resolved requester names.
  - Request an export.
SOURCE: `projects/shared/src/core/state/client-exports.store.ts`
CALLS:
  - ClientExportsService — `requestClientExportByPlatform`, `requestClientExport`, `getClientExportsByPlatform`, `getClientExports`
  - AccountNameResolver — `resolve`, `get`
  - ClientExportMapper — `fromStartedResponse`, `fromResponse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - ClientExportsPanelComponent

COMPONENT_NAME: ClientFiguresStore
TYPE: Store
PURPOSE: Reporting figures of a client for a period.
RESPONSIBILITIES:
  - Load figures and keep the typed error.
SOURCE: `projects/shared/src/core/state/client-figures.store.ts`
CALLS:
  - AnalyticsService — `getClientSummaries`
  - ClientFiguresMapper — `toFilterParams`, `fromResponse`
  - ApiErrorParser — `parse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - ClientFiguresComponent

COMPONENT_NAME: ClientLimitHistoryStore
TYPE: Store
PURPOSE: Paged limit change history of one client.
RESPONSIBILITIES:
  - Load and page changes with resolved author names.
SOURCE: `projects/shared/src/core/state/client-limit-history.store.ts`
CALLS:
  - SubscriptionLimitsService — `listClientLimitChanges`
  - AccountNameResolver — `resolve`, `get`
  - SubscriptionLimitMapper — `changeFromResponse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - ClientLimitHistoryComponent

COMPONENT_NAME: ClientLimitsStore
TYPE: Store
PURPOSE: Subscription limits of one client.
RESPONSIBILITIES:
  - Load, set and reset limits, replacing the changed one in place.
SOURCE: `projects/shared/src/core/state/client-limits.store.ts`
CALLS:
  - SubscriptionLimitsService — `getClientLimits`, `setClientLimit`, `resetClientLimit`
  - SubscriptionLimitMapper — `fromResponse`, `toRequest`, `toResetRequest`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - ClientLimitDialogComponent
  - ClientLimitsComponent

COMPONENT_NAME: ClientNotificationsStore
TYPE: Store
PURPOSE: Paged notifications of one client.
RESPONSIBILITIES:
  - Load and page notifications.
SOURCE: `projects/shared/src/core/state/client-notifications.store.ts`
CALLS:
  - ClientsService — `listClientNotifications`
  - ClientNotificationMapper — `fromResponse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - ClientNotificationsComponent

COMPONENT_NAME: ClientPointsStore
TYPE: Store
PURPOSE: Paged rental points of one client.
RESPONSIBILITIES:
  - Filter by status and page.
  - Resolve point locations.
SOURCE: `projects/shared/src/core/state/client-points.store.ts`
CALLS:
  - ClientsService — `listClientPoints`
  - ErrorMessageResolver — `resolve`
  - GeoLocationLookupStore — `ensure`
  - ClientPointMapper — `fromResponse`
  - ApiErrorParser — `parse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - ClientPointsComponent

COMPONENT_NAME: ClientRebuildsStore
TYPE: Store
PURPOSE: Paged reporting rebuilds of one client.
RESPONSIBILITIES:
  - Load rebuilds with resolved initiator names.
  - Start a rebuild.
SOURCE: `projects/shared/src/core/state/client-rebuilds.store.ts`
CALLS:
  - AnalyticsService — `startAnalyticsRebuild`, `listAnalyticsRebuilds`
  - AccountNameResolver — `resolve`, `get`
  - AnalyticsRebuildMapper — `fromStartedResponse`, `fromSummaryResponse`
  - PageMapper — `fromResponse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - ClientRebuildsComponent

COMPONENT_NAME: ClientRestoreRunsStore
TYPE: Store
PURPOSE: Restore runs of one client.
RESPONSIBILITIES:
  - Load runs.
  - Start, step and finish a run, updating it in place.
SOURCE: `projects/shared/src/core/state/client-restore-runs.store.ts`
CALLS:
  - RestoreRunService — `list`, `start`, `completeStep`, `finish`
CALLED_BY:
  - RestoreFinishDialogComponent
  - RestoreRunbookComponent
  - RestoreStartDialogComponent
  - RestoreStepDialogComponent

COMPONENT_NAME: PasswordLinkStore
TYPE: Store
PURPOSE: Saving state of setting a password by link.
RESPONSIBILITIES:
  - Send the token and the new password.
SOURCE: `projects/shared/src/core/state/password-link.store.ts`
CALLS:
  - UsersService — `useLink`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - PasswordLinkComponent

COMPONENT_NAME: TemporaryPasswordStore
TYPE: Store
PURPOSE: State of a temporary password renewal link and the request for a new password.
RESPONSIBILITIES:
  - Check the link and request a new temporary password, with the token in the request body only.
SOURCE: `projects/shared/src/core/state/temporary-password.store.ts`
CALLS:
  - UsersService — `checkTemporaryPasswordLink`, `renewTemporaryPassword`
  - TemporaryPasswordMapper — `toRequest`, `fromStateResponse`, `fromRequestedResponse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - TemporaryPasswordComponent

COMPONENT_NAME: PlatformSettingChangesStore
TYPE: Store
PURPOSE: Paged change history of platform settings.
RESPONSIBILITIES:
  - Search and page changes.
  - Resolve authors from platform managers.
SOURCE: `projects/shared/src/core/state/platform-setting-changes.store.ts`
CALLS:
  - BusinessSettingsService — `listPlatformSettingChanges`
  - PlatformManagersService — `listPlatformManagers`
  - PlatformSettingMapper — `changeFromResponse`
  - PlatformManagerMapper — `fromResponse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - PlatformSettingChangesComponent
  - PlatformSettingsPageComponent

COMPONENT_NAME: PlatformSettingsStore
TYPE: Store
PURPOSE: Platform settings catalogue.
RESPONSIBILITIES:
  - Load, change and reset settings, tracking the busy keys.
SOURCE: `projects/shared/src/core/state/platform-settings.store.ts`
CALLS:
  - BusinessSettingsService — `listPlatformSettings`, `changePlatformSetting`, `resetPlatformSetting`
  - PlatformSettingMapper — `fromResponse`, `toChangeRequest`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - PlatformSettingChangesComponent
  - PlatformSettingListComponent
  - PlatformSettingsPageComponent
  - SettingValueDialogComponent

COMPONENT_NAME: PointAdminStore
TYPE: Store
PURPOSE: Rental points in the admin app.
RESPONSIBILITIES:
  - Load all points and one point.
  - Create and edit a point, saving its location first.
  - Change the point status.
SOURCE: `projects/shared/src/core/state/point-admin.store.ts`
CALLS:
  - RentalPointsService — `searchPoints`, `getPoint`, `registerPoint`, `updatePoint`, `changeStatus`
  - GeoService — `saveLocation`
  - GeoLocationLookupStore — `byId`, `ensure`, `put`
  - PointMapper — `fromResponse`, `toCreateRequest`, `toUpdateRequest`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - BusinessPageComponent
  - BusinessSettingHistoryComponent
  - BusinessSettingListComponent
  - BusinessSettingPointsComponent
  - EquipmentListComponent
  - PointCashTabComponent
  - PointCreateDialogComponent
  - PointDetailPageComponent
  - PointListViewStore
  - PointLocationPresetsComponent
  - PointOperationsTabComponent
  - PointProfileFormComponent
  - PointProfileTabComponent
  - PointResultsTabComponent
  - PointSelectComponent
  - PointsPageComponent
  - PointStatusActionsComponent
  - PointTransfersTabComponent
  - RentalFilterComponent

COMPONENT_NAME: StoredFileDownloadStore
TYPE: Store
PURPOSE: One file offered by a download link.
RESPONSIBILITIES:
  - Describe the file behind the token.
  - Download and save it.
SOURCE: `projects/shared/src/core/state/stored-file-download.store.ts`
CALLS:
  - StoredFilesService — `describeStoredFileDownload`, `downloadStoredFile`
  - ClientExportMapper — `fromDownloadResponse`
  - ApiErrorParser — `parse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - FileDownloadPageComponent

COMPONENT_NAME: UsageRecountDetailsStore
TYPE: Store
PURPOSE: One usage recount, polled while it runs.
RESPONSIBILITIES:
  - Poll until the recount finishes.
  - Resolve the initiator's name.
SOURCE: `projects/shared/src/core/state/usage-recount-details.store.ts`
CALLS:
  - SubscriptionLimitsService — `getUsageRecount`
  - AccountNameResolver — `resolve`, `get`
  - ErrorMessageResolver — `resolve`
  - UsageRecountMapper — `fromResponse`
  - ApiErrorParser — `parse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - ClientUsageRecountComponent
  - RecountDetailsComponent

COMPONENT_NAME: UsageRecountsStore
TYPE: Store
PURPOSE: Paged usage recounts.
RESPONSIBILITIES:
  - Load and page recounts, polling while one of them runs.
  - Start a recount.
SOURCE: `projects/shared/src/core/state/usage-recounts.store.ts`
CALLS:
  - SubscriptionLimitsService — `startUsageRecount`, `listUsageRecounts`
  - AccountNameResolver — `resolve`, `get`
  - UsageRecountMapper — `toRequest`, `fromStartedResponse`, `fromSummaryResponse`
  - PageMapper — `fromResponse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - ClientUsageRecountComponent
  - RecountsListComponent

COMPONENT_NAME: UsageStore
TYPE: Store
PURPOSE: Usage against the subscription limits of the own business.
RESPONSIBILITIES:
  - Load usage.
  - Tell whether a dimension is at its limit and why creation is blocked.
SOURCE: `projects/shared/src/core/state/usage.store.ts`
CALLS:
  - SubscriptionLimitsService — `getUsage`
  - SubscriptionLimitMapper — `usageFromResponse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - EquipmentListComponent
  - PointsPageComponent
  - UsagePageComponent
  - UsersListComponent

### Admin feature components

COMPONENT_NAME: EquipmentListComponent
TYPE: Gateway
PURPOSE: Paged, filtered equipment catalogue table with create/edit dialogs.
RESPONSIBILITIES:
  - Drive page, type, condition and owning-point filters on the store (`pointSlug` on `GET /api/equipments` is an admin-only filter; operators get 403 on this endpoint and find equipment through availability and single-item lookups).
  - Show each unit's owning rental point (name joined by `pointSlug` from `PointAdminStore`, provided at this component) and an "In transit" badge for `locationState = IN_TRANSIT`.
  - Open the equipment dialog and reload on a truthy result.
SOURCE: `projects/admin/src/app/equipment/equipment-list.component.ts`
CALLS:
  - EquipmentStore — `load()`, `setFilterType()`, `setFilterConditions()`, `setFilterPoint()`, `setPage()`, items/total/page signals.
  - EquipmentTypeStore — `types()`, `typesForEquipment()`.
  - PointAdminStore — `load()`, `points()`, `nameBySlug()`.
  - EquipmentDialogComponent — create and edit.
  - EquipmentConditionFilterComponent — condition filter control.
  - UsageStore — `isBlocked`, `blockReason`, `load`
  - TruncatePipe — rendered in the template
CALLED_BY:
  - AdminRoutes

COMPONENT_NAME: EquipmentDialogComponent
TYPE: Gateway
PURPOSE: Create/edit dialog for an equipment unit.
RESPONSIBILITIES:
  - Build the reactive form from `MAT_DIALOG_DATA`.
  - Require the owning rental point (`pointSlug`, admin-only selector; permanently closed points are hidden except the unit's current one). A different point on edit moves the unit.
  - Create or update and close with `true` on success; errors are handled locally (`suppressErrorNotification`), with `equipment.point.required` / `equipment.point.not_accepting_equipment` bound to the point field.
SOURCE: `projects/admin/src/app/equipment/equipment-dialog.component.ts`
CALLS:
  - EquipmentStore — `create()`, `update()`, `saving`.
  - ApiErrorParser — failure handling.
  - ErrorMessageResolver — failure handling.
  - NotificationService — failure handling.
  - applyServerErrors — failure handling.
  - MatSnackBar — success message.
  - EquipmentTypeDropdownComponent — type selection.
  - SaveButtonComponent — rendered in the template
  - CancelButtonComponent — rendered in the template
  - suppressErrorNotification — `suppressErrorNotification()`
  - server-errors.util — `applyServerErrors()`, `clearServerErrors()`
CALLED_BY:
  - EquipmentListComponent

COMPONENT_NAME: EquipmentTypeListComponent
TYPE: Gateway
PURPOSE: Equipment-type table with create/edit dialogs.
RESPONSIBILITIES:
  - Render the cached types and open the type dialog.
SOURCE: `projects/admin/src/app/equipment-types/equipment-type-list.component.ts`
CALLS:
  - EquipmentTypeStore — `types()`, `loading()`.
  - EquipmentTypeDialogComponent — create and edit.
CALLED_BY:
  - AdminRoutes

COMPONENT_NAME: EquipmentTypeDialogComponent
TYPE: Gateway
PURPOSE: Create/edit dialog for an equipment type.
RESPONSIBILITIES:
  - Validate slug and name with the shared validators.
  - Create or update and close with `true` on success.
SOURCE: `projects/admin/src/app/equipment-types/equipment-type-dialog.component.ts`
CALLS:
  - EquipmentTypeStore — `create()`, `update()`, `saving`.
  - MatSnackBar — failure message.
  - SaveButtonComponent — rendered in the template
  - CancelButtonComponent — rendered in the template
CALLED_BY:
  - EquipmentTypeListComponent

COMPONENT_NAME: TariffListComponent
TYPE: Gateway
PURPOSE: Paged tariff table with activation control and create/edit dialogs.
RESPONSIBILITIES:
  - Turn the filters, sort and page into a `TariffQuery` for the store; inactive tariffs are hidden by default.
  - Activate and deactivate tariffs, open the tariff dialog, refresh the current page on success.
SOURCE: `projects/admin/src/app/tariffs/tariff-list.component.ts`
CALLS:
  - TariffStore — `load()`, `setPage()`, `activate()`, `deactivate()`, list signals.
  - TariffDialogComponent — create and edit.
  - MatSnackBar — action feedback.
  - PaginatorComponent — rendered in the template
  - TariffFiltersComponent — rendered in the template
CALLED_BY:
  - AdminRoutes

COMPONENT_NAME: TariffDialogComponent
TYPE: Gateway
PURPOSE: Create/edit dialog for a tariff, switching parameter sub-forms by pricing type.
RESPONSIBILITIES:
  - Build the tariff form and swap the parameter group per pricing type.
  - Create or update and close with `true` on success.
SOURCE: `projects/admin/src/app/tariffs/tariff-dialog.component.ts`
CALLS:
  - TariffStore — `create()`, `update()`, `saving()`.
  - PricingTypeStore — `pricingTypes()`.
  - DailyParamsComponent — per-pricing-type parameter forms.
  - DegressiveHourlyParamsComponent — per-pricing-type parameter forms.
  - FlatFeeParamsComponent — per-pricing-type parameter forms.
  - FlatHourlyParamsComponent — per-pricing-type parameter forms.
  - SpecialParamsComponent — per-pricing-type parameter forms.
  - EquipmentTypeDropdownComponent — equipment-type selection.
  - MatSnackBar — failure message.
  - SaveButtonComponent — rendered in the template
  - CancelButtonComponent — rendered in the template
CALLED_BY:
  - TariffListComponent

COMPONENT_NAME: DailyParamsComponent
TYPE: Utility
PURPOSE: Parameter sub-form for the daily pricing type.
RESPONSIBILITIES:
  - Render and validate the daily-tariff controls of the supplied form group.
SOURCE: `projects/admin/src/app/tariffs/daily-params.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - TariffDialogComponent

COMPONENT_NAME: DegressiveHourlyParamsComponent
TYPE: Utility
PURPOSE: Parameter sub-form for the degressive-hourly pricing type.
RESPONSIBILITIES:
  - Render and validate the degressive-hourly controls of the supplied form group.
SOURCE: `projects/admin/src/app/tariffs/degressive-hourly-params.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - TariffDialogComponent

COMPONENT_NAME: FlatFeeParamsComponent
TYPE: Utility
PURPOSE: Parameter sub-form for the flat-fee pricing type.
RESPONSIBILITIES:
  - Render and validate the flat-fee controls of the supplied form group.
SOURCE: `projects/admin/src/app/tariffs/flat-fee-params.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - TariffDialogComponent

COMPONENT_NAME: FlatHourlyParamsComponent
TYPE: Utility
PURPOSE: Parameter sub-form for the flat-hourly pricing type.
RESPONSIBILITIES:
  - Render and validate the flat-hourly controls of the supplied form group.
SOURCE: `projects/admin/src/app/tariffs/flat-hourly-params.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - TariffDialogComponent

COMPONENT_NAME: SpecialParamsComponent
TYPE: Utility
PURPOSE: Descriptive placeholder for the special (parameterless) pricing type.
RESPONSIBILITIES:
  - Render the pricing-type description.
SOURCE: `projects/admin/src/app/tariffs/special-params.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - TariffDialogComponent

COMPONENT_NAME: AgreementListComponent
TYPE: Gateway
PURPOSE: Agreement-template table with activation, deletion and the editor dialog.
RESPONSIBILITIES:
  - Sort and render templates; activate, delete and create.
  - Confirm destructive actions and report outcomes.
SOURCE: `projects/admin/src/app/agreements/agreement-list.component.ts`
CALLS:
  - AgreementTemplateStore — `load()`, `activate()`, `delete()`, `create()`, sort signals.
  - AgreementDialogComponent — create and edit.
  - ConfirmDialogComponent — destructive confirmation.
  - NotificationService — success and failure toasts.
  - ApiErrorParser — localized failure copy.
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - AdminRoutes

COMPONENT_NAME: AgreementDialogComponent
TYPE: Gateway
PURPOSE: Editor dialog for an agreement template with variable insertion and PDF preview.
RESPONSIBILITIES:
  - Load the template detail and available substitution variables.
  - Insert variables at the caret and save create/update.
  - Request a PDF preview and open the preview dialog.
SOURCE: `projects/admin/src/app/agreements/agreement-dialog.component.ts`
CALLS:
  - AgreementTemplateStore — `getById()`, `loadVariables()`, `create()`, `update()`, `previewPdf()`.
  - AgreementPdfPreviewDialogComponent — render the preview blob.
  - NotificationService — success and failure toasts.
  - CancelButtonComponent — rendered in the template
  - ApiErrorParser — `parse`
  - server-errors.util — `applyServerErrors()`, `clearServerErrors()`
CALLED_BY:
  - AgreementListComponent

COMPONENT_NAME: AgreementPdfPreviewDialogComponent
TYPE: Gateway
PURPOSE: Displays a generated agreement PDF in an iframe.
RESPONSIBILITIES:
  - Create and revoke an object URL for the blob.
  - Bypass sanitization for the iframe resource URL.
SOURCE: `projects/admin/src/app/agreements/agreement-pdf-preview-dialog.component.ts`
CALLS:
  - DomSanitizer — trust the blob resource URL.
CALLED_BY:
  - AgreementDialogComponent

COMPONENT_NAME: CustomerListComponent
TYPE: Gateway
PURPOSE: Customer search list with navigation into the shared customer profile.
RESPONSIBILITIES:
  - Search customers by phone and navigate to the profile route.
  - Open the shared create dialog.
SOURCE: `projects/admin/src/app/customers/customer-list.component.ts`
CALLS:
  - CustomerListStore — `search()`, `customers()`, `loading()`.
  - CustomerCreateDialogComponent — create a customer.
  - Router — navigate to `/customers/:id`.
CALLED_BY:
  - AdminRoutes

COMPONENT_NAME: RentalListComponent
TYPE: Gateway
PURPOSE: Admin rental history — filter, table and an inline detail panel.
RESPONSIBILITIES:
  - Run the paged rental search from the filter value and URL state.
  - Load the selected rental into the ambient rental store for the side panel.
SOURCE: `projects/admin/src/app/rentals/rental-history.component.ts`
CALLS:
  - RentalSearchStore — `search()`, `items()`, `reload()`.
  - RentalStore — `reset()`, `loadDetail()`.
  - RentalTableComponent — row rendering and sorting.
  - RentalFilterComponent — filter inputs.
  - RentalDetailPanelComponent — inline detail.
  - Router — write filter and selection into the URL.
  - BatchRentalPropertyStore — provided for this component subtree
  - RentalCostCalculationStore — provided for this component subtree
  - CustomerFinanceStore — provided for this component subtree
  - RentalTransactionsStore — provided for this component subtree
  - RentalSignatureStore — provided for this component subtree
  - DamageReportStore — provided for this component subtree
CALLED_BY:
  - AdminRoutes

COMPONENT_NAME: RentalDetailPageComponent
TYPE: Gateway
PURPOSE: Full-page admin rental detail addressed by route id.
RESPONSIBILITIES:
  - Load the rental detail for the bound route input.
  - Host the detail panel and provide the rental store graph.
SOURCE: `projects/admin/src/app/rentals/rental-detail-page.component.ts`
CALLS:
  - RentalStore — `loadDetail()`.
  - RentalDetailPanelComponent — the detail body.
  - Location — back navigation.
  - BatchRentalPropertyStore — provided for this component subtree
  - RentalCostCalculationStore — provided for this component subtree
  - CustomerFinanceStore — provided for this component subtree
  - RentalTransactionsStore — provided for this component subtree
  - RentalSignatureStore — provided for this component subtree
  - DamageReportStore — provided for this component subtree
  - PageHeaderComponent — rendered in the template
CALLED_BY:
  - AdminRoutes

COMPONENT_NAME: RentalDetailPanelComponent
TYPE: Gateway
PURPOSE: Admin rental detail body — summary, equipment, transactions, damage reports and lifecycle actions.
RESPONSIBILITIES:
  - Render the rental identity, period, equipment and cost sections.
  - Write off debt and cancel the rental behind a confirmation.
  - Load the signature summary for the agreement download.
SOURCE: `projects/admin/src/app/rentals/rental-detail-panel.component.ts`
CALLS:
  - RentalStore — lifecycle signals, `loadDetail()`, `writeOffDebt()`, `cancelRental()`.
  - RentalSignatureStore — `load()`.
  - RentalCostCalculationStore — `breakdowns()`.
  - TimeStore — current time for overdue math.
  - ConfirmDialogComponent — destructive confirmation.
  - NotificationService — outcome reporting.
  - RentalDetailSummaryComponent — sections.
  - RentalDamageReportsSectionComponent — sections.
  - RentalTransactionsSectionComponent — sections.
  - RentalAgreementDownloadComponent — sections.
  - LocalTimestampPipe — rendered in the template
  - ShortIdPipe — rendered in the template
  - CardStackComponent — rendered in the template
  - EquipmentUnitCardComponent — rendered in the template
  - RentalStatusBadgeComponent — rendered in the template
  - RentalActionErrorNotifier — `notify`
  - CurrentPointStore — `nameBySlug`, `load`
  - EquipmentUnitViewModelMapper — `forRentalItem`
CALLED_BY:
  - RentalDetailPageComponent
  - RentalListComponent

COMPONENT_NAME: RentalDetailSummaryComponent
TYPE: Utility
PURPOSE: Cost and customer summary block of the admin rental detail.
RESPONSIBILITIES:
  - Render total cost, final-cost state and the customer reference.
SOURCE: `projects/admin/src/app/rentals/rental-detail-summary.component.ts`
CALLS:
  - RentalStore — `finalCost()`, `customer()`.
  - RentalCostCalculationStore — `totalCost()`, `isFinal()`.
  - RentalTransactionsStore — reserved amount.
  - MoneyPipe — rendered in the template
  - CustomerRefComponent — rendered in the template
  - RentalPeriodSectionComponent — rendered in the template
  - RentalPriceModeBadgeComponent — rendered in the template
CALLED_BY:
  - RentalDetailPanelComponent

COMPONENT_NAME: RentalDamageReportsSectionComponent
TYPE: Utility
PURPOSE: Damage reports attached to the rental.
RESPONSIBILITIES:
  - Search damage reports for the active rental id and render the list.
SOURCE: `projects/admin/src/app/rentals/rental-damage-reports-section.component.ts`
CALLS:
  - DamageReportStore — `search()`, `items()`, `loading()`.
  - RentalStore — the active rental id.
  - DamageReportListItemComponent — row rendering.
  - CollapsibleSectionComponent — rendered in the template
CALLED_BY:
  - RentalDetailPanelComponent

COMPONENT_NAME: RentalTransactionsSectionComponent
TYPE: Utility
PURPOSE: Transactions attached to the rental.
RESPONSIBILITIES:
  - Render the rental transaction list.
SOURCE: `projects/admin/src/app/rentals/rental-transactions-section.component.ts`
CALLS:
  - RentalTransactionsStore — `transactions()`, `loading()`.
  - RentalStore — the active rental id.
  - TransactionListItemComponent — row rendering.
  - CardStackComponent — rendered in the template
  - CollapsibleSectionComponent — rendered in the template
CALLED_BY:
  - RentalDetailPanelComponent

COMPONENT_NAME: RentalTableComponent
TYPE: Utility
PURPOSE: Presentational rental table with sorting and row selection.
RESPONSIBILITIES:
  - Render rows and emit `rowSelect` and `sortChange`.
SOURCE: `projects/admin/src/app/rentals/rental-table.component.ts`
CALLS:
  - RentalEquipmentCellComponent — equipment cell.
  - RentalStatusBadgeComponent — status cell.
  - MoneyPipe — rendered in the template
  - LocalTimestampPipe — rendered in the template
  - ShortIdPipe — rendered in the template
  - CustomerRefComponent — rendered in the template
CALLED_BY:
  - RentalListComponent

COMPONENT_NAME: RentalFilterComponent
TYPE: Utility
PURPOSE: Rental search filter with customer autocomplete and a date range.
RESPONSIBILITIES:
  - Emit `filterChange` with the composed filter value.
SOURCE: `projects/admin/src/app/rentals/rental-filter.component.ts`
CALLS:
  - CustomerListStore — `search()`, `customers()`.
  - PointAdminStore — `points`, `load`
  - PhoneCharactersOnlyDirective — rendered in the template
CALLED_BY:
  - RentalListComponent

COMPONENT_NAME: RentalEquipmentCellComponent
TYPE: Utility
PURPOSE: Compact equipment summary cell for the rental table.
RESPONSIBILITIES:
  - Render the equipment badges of a rental row.
SOURCE: `projects/admin/src/app/rentals/rental-equipment-cell.component.ts`
CALLS:
  - EquipmentBadgeComponent — badge rendering.
CALLED_BY:
  - RentalTableComponent

COMPONENT_NAME: TransactionHistoryComponent
TYPE: Gateway
PURPOSE: Admin transaction history with filter, paging and row navigation.
RESPONSIBILITIES:
  - Run the paged transaction search from filter and URL state.
  - Navigate to the transaction details route.
SOURCE: `projects/admin/src/app/transactions/transaction-history.component.ts`
CALLS:
  - TransactionSearchStore — `search()`, `reload()`, `items()`, page signals.
  - TransactionFilterComponent — filter inputs.
  - TransactionListItemComponent — row rendering.
  - Router — URL state and row navigation.
CALLED_BY:
  - AdminRoutes

COMPONENT_NAME: TransactionDetailsPageComponent
TYPE: Gateway
PURPOSE: Full-page transaction details addressed by route id.
RESPONSIBILITIES:
  - Load the transaction details, customer and operator.
  - Render the details view and provide back navigation.
SOURCE: `projects/admin/src/app/transactions/transaction-details-page.component.ts`
CALLS:
  - TransactionDetailsStore — `load()`, `details()`, `customer()`, `operatorName()`.
  - TransactionDetailsViewComponent — details rendering.
  - Location — back navigation.
  - PageHeaderComponent — rendered in the template
CALLED_BY:
  - AdminRoutes

COMPONENT_NAME: TransactionFilterComponent
TYPE: Utility
PURPOSE: Transaction search filter with customer autocomplete, ledger types and a date range.
RESPONSIBILITIES:
  - Emit `filterChange` with the composed filter value.
SOURCE: `projects/admin/src/app/transactions/transaction-filter.component.ts`
CALLS:
  - CustomerListStore — `search()`, `customers()`.
  - PhoneCharactersOnlyDirective — rendered in the template
CALLED_BY:
  - TransactionHistoryComponent

COMPONENT_NAME: DamageReportHistoryComponent
TYPE: Gateway
PURPOSE: Admin damage-report history with filter, paging and deep links.
RESPONSIBILITIES:
  - Run the paged damage-report search from filter and URL state.
  - Build cross-app links from `document.baseURI` and navigate to report details.
SOURCE: `projects/admin/src/app/damage-reports/damage-report-history.component.ts`
CALLS:
  - DamageReportStore — `search()`, `reload()`, `items()`, `customer()`, page signals.
  - DamageReportFilterComponent — filter inputs.
  - DeployedPath — build deployed links.
  - Router — URL state and row navigation.
  - LocalTimestampPipe — rendered in the template
  - MoneyPipe — rendered in the template
  - PenaltyStatusBadgeComponent — rendered in the template
CALLED_BY:
  - AdminRoutes

COMPONENT_NAME: DamageReportFilterComponent
TYPE: Utility
PURPOSE: Damage-report filter inputs.
RESPONSIBILITIES:
  - Emit `filterChange` with the composed filter value.
SOURCE: `projects/admin/src/app/damage-reports/damage-report-filter.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - DamageReportHistoryComponent

COMPONENT_NAME: UsersListComponent
TYPE: Gateway
PURPOSE: User administration table — create, edit, deactivate, reactivate and reset passwords.
RESPONSIBILITIES:
  - List users and guard actions against the current user.
  - Confirm destructive actions and surface generated temporary passwords.
SOURCE: `projects/admin/src/app/users/users-list.component.ts`
CALLS:
  - ManagedUserStore — `load()`, `update()`, `deactivate()`, `resetPassword()`.
  - UserStore — the current user, to prevent self-lockout.
  - UserCreateDialogComponent — user forms.
  - UserEditDialogComponent — user forms.
  - ConfirmDialogComponent — destructive confirmation.
  - TemporaryPasswordDialogComponent — show the generated password.
  - NotificationService — failure reporting.
  - ErrorMessageResolver — failure reporting.
  - UsageStore — `isBlocked`, `blockReason`, `load`
  - ApiErrorParser — `parse`
  - suppressErrorNotification — `suppressErrorNotification()`
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - AdminRoutes

COMPONENT_NAME: BusinessPageComponent
TYPE: Gateway
PURPOSE: `/business` shell — the administrator's own business as one page: identity header (display name, status badge, legal name), subtitle and the "Profile" / "Settings" / "Business history" / "Settings history" segmented tabs (child routes `profile`, `settings`, `changes`, `history`). Legacy `/business-settings[/values|/history]` URLs redirect here.
RESPONSIBILITIES:
  - Load the own business through `OwnBusinessStore.load()` (error toast suppressed; the Profile tab shows Retry).
  - Provide `BusinessSettingsStore` and `BusinessSettingHistoryStore` for the settings tabs.
SOURCE: `projects/admin/src/app/business/business-page.component.ts`
CALLS:
  - OwnBusinessStore — `load()`.
  - SegmentedTabsComponent — link-mode tabs.
  - ClientStatusBadgeComponent — status chip.
  - BusinessSettingsStore — provided for this component subtree
  - BusinessSettingHistoryStore — provided for this component subtree
  - PointAdminStore — provided for this component subtree
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - BusinessRoutes

COMPONENT_NAME: BusinessProfileComponent
TYPE: Gateway
PURPOSE: Profile tab — read view of the own business (business, location and settings, administrator, record) with "Edit details" and "Change administrator"; a closed business is read-only.
RESPONSIBILITIES:
  - Resolve the administrator name from `ManagedUserStore`; show the location via `GeoLocationLookupStore.describe()`.
  - Time zone and currency are read-only (not part of `PUT /api/business`).
SOURCE: `projects/admin/src/app/business/profile/business-profile.component.ts`
CALLS:
  - OwnBusinessStore — `business`, `load`
  - ManagedUserStore — `users`, `load`
  - GeoLocationLookupStore — injected dependency
  - BusinessEditDialogComponent — opened as a dialog
  - BusinessAdministratorDialogComponent — opened as a dialog
  - suppressErrorNotification — `suppressErrorNotification()`
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - BusinessRoutes

COMPONENT_NAME: BusinessEditDialogComponent
TYPE: Gateway
PURPOSE: Edit display name, legal name, registration number and location (country locked to the registration country) using the shared client form helpers.
RESPONSIBILITIES:
  - Save through `OwnBusinessStore.updateDetails()` (keeps the current administrator); `409 shared.resource.optimistic_lock` shows a Reload banner; `tenants.client.business_location_outside_country` binds to the location; other field errors via `applyClientErrors`.
SOURCE: `projects/admin/src/app/business/profile/business-edit-dialog.component.ts`
CALLS:
  - CancelButtonComponent — rendered in the template
  - GeoLocationFieldsComponent — rendered in the template
  - OwnBusinessStore — `saving`, `updateDetails`, `load`
  - GeoLocationLookupStore — `byId`
  - NotificationService — `success`, `error`
  - ApiErrorParser — `parse`
  - suppressErrorNotification — `suppressErrorNotification()`
  - server-errors.util — `clearServerErrors()`
CALLED_BY:
  - BusinessProfileComponent

COMPONENT_NAME: BusinessAdministratorDialogComponent
TYPE: Gateway
PURPOSE: Hand the designated administrator role to another active ADMIN user of the business — select, then confirm naming both people.
RESPONSIBILITIES:
  - Candidates: `ManagedUserStore` users that are ACTIVE with role ADMIN, minus the current administrator; empty state links to Users.
  - `tenants.client.administrator_invalid` shows inline and reloads the users; 409 shows the Reload banner.
SOURCE: `projects/admin/src/app/business/profile/business-administrator-dialog.component.ts`
CALLS:
  - CancelButtonComponent — rendered in the template
  - OwnBusinessStore — `saving`, `changeAdministrator`, `load`
  - ManagedUserStore — `users`, `load`
  - NotificationService — `success`, `error`
  - ApiErrorParser — `parse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - BusinessProfileComponent

COMPONENT_NAME: BusinessSettingListComponent
TYPE: Gateway
PURPOSE: Table of every catalogue setting — description, key, effective value, source chip, installation default — with Change, Reset to default and History actions.
RESPONSIBILITIES:
  - Format values per kind (minutes, money with the `unit` currency, text); unknown kinds are read-only.
  - Confirm a reset; on `settings.version.conflict` / `settings.key.not_editable` warn and reload the list.
  - "History" opens the history tab filtered to the setting (`?settingKey=`).
SOURCE: `projects/admin/src/app/business/business-setting-list.component.ts`
CALLS:
  - BusinessSettingsStore — `load()`, `reset()`.
  - ConfirmDialogComponent — reset confirmation.
  - NotificationService — success and failure reporting.
  - BusinessSettingPointsComponent — rendered in the template
  - PointAdminStore — `load`
  - SettingValueDialogComponent — opened as a dialog
  - ApiErrorParser — `parse`
CALLED_BY:
  - BusinessRoutes

COMPONENT_NAME: DatePatternLegendComponent
TYPE: Utility
PURPOSE: Dumb legend of Java `DateTimeFormatter` symbols (yyyy, MM, dd, HH, mm, …) with localized explanations, shown in the change dialog of date and date-time pattern settings.
RESPONSIBILITIES:
  - Dumb legend of Java `DateTimeFormatter` symbols (yyyy, MM, dd, HH, mm, …) with localized explanations, shown in the change dialog of date and date-time pattern settings.
SOURCE: `projects/shared/src/shared/components/setting-dialog/date-pattern-legend.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - SettingValueDialogComponent

COMPONENT_NAME: BusinessHistoryComponent
TYPE: Gateway
PURPOSE: Business-history tab — changes of the own business (profile edits, administrator handovers, status changes, data exports) in a paged table (when, change with reason, fields with previous → new value, author), filtered by kind and from/to day.
RESPONSIBILITIES:
  - Keep `kind`, `from`, `to`, `page`, `size` in the URL query and search on every change.
  - Show field names, statuses, locations and administrators as readable text; an author who is not a user of the business shows as "Unknown user".
SOURCE: `projects/admin/src/app/business/business-history.component.ts`
CALLS:
  - OwnBusinessHistoryStore — `search()`, `reload()`; provided by this component.
  - GeoLocationLookupStore — `ensure`, `describe`
  - LocalTimestampPipe — rendered in the template
  - ValueChangePipe — rendered in the template
  - PaginatorComponent — rendered in the template
CALLED_BY:
  - BusinessRoutes

COMPONENT_NAME: BusinessSettingHistoryComponent
TYPE: Gateway
PURPOSE: Settings-history tab — filter by setting and from/to day, paged table (changed at, setting, kind with previous → new value, author).
RESPONSIBILITIES:
  - Keep `settingKey`, `from`, `to`, `page`, `size` in the URL query and search on every change.
SOURCE: `projects/admin/src/app/business/business-setting-history.component.ts`
CALLS:
  - BusinessSettingHistoryStore — `search()`, `reload()`.
  - BusinessSettingsStore — `ensureLoaded()` for the setting filter.
  - ValueChangePipe — rendered in the template
  - PointAdminStore — `points`, `load`, `nameBySlug`
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - BusinessRoutes

COMPONENT_NAME: UserCreateDialogComponent
TYPE: Gateway
PURPOSE: Create-user dialog with role selection and password policy.
RESPONSIBILITIES:
  - Validate the form, submit with error suppression and bind server field errors.
  - Show the temporary password on success.
SOURCE: `projects/admin/src/app/users/user-create-dialog.component.ts`
CALLS:
  - ManagedUserStore — `create()`, `saving`.
  - applyServerErrors — bind backend validation errors.
  - clearServerErrors — bind backend validation errors.
  - TemporaryPasswordDialogComponent — show the generated password.
  - NotificationService — success and failure toasts.
  - CancelButtonComponent — rendered in the template
  - AccountPhoneFieldComponent — rendered in the template
  - ErrorMessageResolver — `resolve`
  - ApiErrorParser — `parse`
  - suppressErrorNotification — `suppressErrorNotification()`
  - server-errors.util — `applyServerErrors()`, `clearServerErrors()`
CALLED_BY:
  - UsersListComponent

COMPONENT_NAME: UserEditDialogComponent
TYPE: Gateway
PURPOSE: Edit-user dialog for display name, roles and status.
RESPONSIBILITIES:
  - Submit with error suppression and bind server field errors.
SOURCE: `projects/admin/src/app/users/user-edit-dialog.component.ts`
CALLS:
  - ManagedUserStore — `update()`, `saving`.
  - applyServerErrors — bind backend validation errors.
  - clearServerErrors — bind backend validation errors.
  - NotificationService — failure toast.
  - CancelButtonComponent — rendered in the template
  - AccountPhoneFieldComponent — rendered in the template
  - ErrorMessageResolver — `resolve`
  - ApiErrorParser — `parse`
  - suppressErrorNotification — `suppressErrorNotification()`
  - server-errors.util — `applyServerErrors()`, `clearServerErrors()`
CALLED_BY:
  - UsersListComponent

COMPONENT_NAME: AnalyticsPageComponent
TYPE: Gateway
PURPOSE: Analytics container owning tab, range and drill-down state in the URL.
RESPONSIBILITIES:
  - Provide the `REVENUE_REPORT_SOURCES` multi-source array.
  - Mirror tab, range, paging, sort and selected customer into query params.
  - Delegate refresh to the active panel.
SOURCE: `projects/admin/src/app/analytics/analytics-page.component.ts`
CALLS:
  - OperatorRevenueSource — provided as the source array.
  - EquipmentTypeRevenueSource — provided as the source array.
  - EquipmentUnitRevenueSource — provided as the source array.
  - RevenueReportPanelComponent — revenue tabs.
  - CustomerAnalyticsPanelComponent — customer tab.
  - Router — URL state.
  - PointRevenueSource — provided for this component subtree
  - SegmentedTabsComponent — rendered in the template
  - RevenueFilterComponent — rendered in the template
  - OperatorSelectComponent — rendered in the template
  - PointSelectComponent — rendered in the template
  - EquipmentTypeSelectComponent — rendered in the template
  - EquipmentUnitSelectComponent — rendered in the template
CALLED_BY:
  - AdminRoutes

COMPONENT_NAME: RevenueReportPanelComponent
TYPE: Gateway
PURPOSE: One revenue report — filter, chart, totals and bucket table.
RESPONSIBILITIES:
  - Push report id, query and metric into the store and render the result.
  - Emit drill-down requests for selectable rows.
SOURCE: `projects/admin/src/app/analytics/revenue-report-panel.component.ts`
CALLS:
  - AnalyticsRevenueStore — `setReportId()`, `setQuery()`, `setMetric()`, `reload()`, report signals.
  - RevenueChartComponent — presentation.
  - RevenueTotalsComponent — presentation.
  - RevenueBucketTableComponent — presentation.
CALLED_BY:
  - AnalyticsPageComponent

COMPONENT_NAME: RevenueFilterComponent
TYPE: Utility
PURPOSE: Revenue report filter — date range, granularity, metric and scope selectors.
RESPONSIBILITIES:
  - Emit `filterChange` with the composed value.
SOURCE: `projects/admin/src/app/analytics/revenue-filter.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - AnalyticsPageComponent

COMPONENT_NAME: RevenueChartComponent
TYPE: Utility
PURPOSE: ECharts bar/line chart of revenue buckets.
RESPONSIBILITIES:
  - Build the chart option from buckets, granularity, metric and dimension keys.
SOURCE: `projects/admin/src/app/analytics/revenue-chart.component.ts`
CALLS:
  - echarts-setup — registered ECharts modules through `provideEchartsCore`.
CALLED_BY:
  - RevenueReportPanelComponent

COMPONENT_NAME: RevenueBucketTableComponent
TYPE: Utility
PURPOSE: Tabular revenue buckets with optional row selection.
RESPONSIBILITIES:
  - Render bucket rows, metric columns and unattributed hints; emit `rowSelect`.
SOURCE: `projects/admin/src/app/analytics/revenue-bucket-table.component.ts`
CALLS:
  - MoneyPipe — rendered in the template
CALLED_BY:
  - RevenueReportPanelComponent

COMPONENT_NAME: RevenueTotalsComponent
TYPE: Utility
PURPOSE: Totals row of metric tiles for a revenue report.
RESPONSIBILITIES:
  - Render one tile per metric key.
SOURCE: `projects/admin/src/app/analytics/revenue-totals.component.ts`
CALLS:
  - MoneyPipe — rendered in the template
CALLED_BY:
  - CustomerEquipmentBreakdownComponent
  - CustomerSummaryPanelComponent
  - RevenueReportPanelComponent

COMPONENT_NAME: CustomerAnalyticsPanelComponent
TYPE: Gateway
PURPOSE: Customer analytics tab — summary tiles, chart and ranked spend table.
RESPONSIBILITIES:
  - Push range, list state and chart metric into the store.
  - Emit paging, sorting and customer-selection events upward.
SOURCE: `projects/admin/src/app/analytics/customer-analytics-panel.component.ts`
CALLS:
  - CustomerAnalyticsStore — `setRange()`, `setList()`, `setChartMetric()`, `reload()`.
  - CustomerSummaryPanelComponent — presentation.
  - CustomerSummaryChartComponent — presentation.
  - CustomerSpendTableComponent — presentation.
  - CustomerEquipmentBreakdownComponent — rendered in the template
CALLED_BY:
  - AnalyticsPageComponent

COMPONENT_NAME: CustomerEquipmentBreakdownComponent
TYPE: Gateway
PURPOSE: Drill-down showing one customer's equipment revenue breakdown.
RESPONSIBILITIES:
  - Push range and customer id into the store and render the breakdown.
  - Emit `back` to return to the ranked list.
SOURCE: `projects/admin/src/app/analytics/customer-equipment-breakdown.component.ts`
CALLS:
  - CustomerEquipmentBreakdownStore — `setRange()`, `setCustomerId()`, `reload()`, `typeNameFor()`, `unitNameFor()`.
  - CustomerEquipmentTableComponent — table rendering.
  - RevenueTotalsComponent — rendered in the template
CALLED_BY:
  - CustomerAnalyticsPanelComponent

COMPONENT_NAME: CustomerEquipmentTableComponent
TYPE: Utility
PURPOSE: Nested type/unit revenue table for the customer drill-down.
RESPONSIBILITIES:
  - Render equipment types with their unit rows and metric columns.
SOURCE: `projects/admin/src/app/analytics/customer-equipment-table.component.ts`
CALLS:
  - MoneyPipe — rendered in the template
CALLED_BY:
  - CustomerEquipmentBreakdownComponent

COMPONENT_NAME: CustomerSpendTableComponent
TYPE: Utility
PURPOSE: Ranked customer spend table with sorting and row selection.
RESPONSIBILITIES:
  - Render spend rows; emit `sortChange` and `rowSelect`.
SOURCE: `projects/admin/src/app/analytics/customer-spend-table.component.ts`
CALLS:
  - MoneyPipe — rendered in the template
CALLED_BY:
  - CustomerAnalyticsPanelComponent

COMPONENT_NAME: CustomerSummaryPanelComponent
TYPE: Utility
PURPOSE: Customer count and total tiles.
RESPONSIBILITIES:
  - Render the summary counts and totals, flagging operator-filtered results.
SOURCE: `projects/admin/src/app/analytics/customer-summary-panel.component.ts`
CALLS:
  - CustomerCountTileComponent — tile rendering.
  - RevenueTotalsComponent — rendered in the template
CALLED_BY:
  - CustomerAnalyticsPanelComponent

COMPONENT_NAME: CustomerSummaryChartComponent
TYPE: Utility
PURPOSE: ECharts chart of customer summary buckets.
RESPONSIBILITIES:
  - Build the chart option from buckets, granularity and metric.
SOURCE: `projects/admin/src/app/analytics/customer-summary-chart.component.ts`
CALLS:
  - echarts-setup — registered ECharts modules through `provideEchartsCore`.
CALLED_BY:
  - CustomerAnalyticsPanelComponent

COMPONENT_NAME: CustomerCountTileComponent
TYPE: Utility
PURPOSE: Single labelled customer-count tile.
RESPONSIBILITIES:
  - Render label, hint and value.
SOURCE: `projects/admin/src/app/analytics/customer-count-tile.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - CustomerSummaryPanelComponent

COMPONENT_NAME: EquipmentTypeSelectComponent
TYPE: Utility
PURPOSE: Equipment-type scope selector for analytics filters.
RESPONSIBILITIES:
  - Load types on demand and emit the selected slug.
SOURCE: `projects/admin/src/app/analytics/equipment-type-select.component.ts`
CALLS:
  - EquipmentTypeStore — `types()`, `load()`.
CALLED_BY:
  - AnalyticsPageComponent

COMPONENT_NAME: EquipmentUnitSelectComponent
TYPE: Utility
PURPOSE: Equipment-unit scope selector bound to a type slug.
RESPONSIBILITIES:
  - Load units for the selected type and emit the selected unit id.
SOURCE: `projects/admin/src/app/analytics/equipment-unit-select.component.ts`
CALLS:
  - EquipmentUnitOptionsStore — `setTypeSlug()`, items.
CALLED_BY:
  - AnalyticsPageComponent

COMPONENT_NAME: OperatorSelectComponent
TYPE: Utility
PURPOSE: Operator scope selector for analytics filters.
RESPONSIBILITIES:
  - Load users on demand and emit the selected operator id.
SOURCE: `projects/admin/src/app/analytics/operator-select.component.ts`
CALLS:
  - ManagedUserStore — `users()`, `load()`.
CALLED_BY:
  - AnalyticsPageComponent

COMPONENT_NAME: echarts-setup
TYPE: Utility
PURPOSE: Side-effect module registering the ECharts components the admin charts use.
RESPONSIBILITIES:
  - Register bar/line charts, grid, tooltip, legend, data zoom and the canvas renderer.
  - Re-export the configured `echarts` instance.
SOURCE: `projects/admin/src/app/analytics/echarts-setup.ts`
CALLS:
  - NONE
CALLED_BY:
  - CustomerSummaryChartComponent
  - RevenueChartComponent

COMPONENT_NAME: PointsPageComponent
TYPE: Gateway
PURPOSE: Admin `/points` list page — summary cards, closed-points filter and the money table.
RESPONSIBILITIES:
  - Provide `PointAdminStore`, `PointMoneyOverviewStore` and `PointListViewStore`; trigger `load()` with the business clock.
  - Navigate a row to `/points/:slug`; open `PointCreateDialogComponent` and navigate to `/points/:slug/profile` on success.
SOURCE: `projects/admin/src/app/points/points-page.component.ts`
CALLS:
  - PointListViewStore — rows, filter, counter, summary.
  - PointListComponent — rendered in the template
  - PointMoneySummaryCardsComponent — rendered in the template
  - PointCreateDialogComponent — opened as a dialog
  - TimeStore — `getCurrentDate()`.
  - PointAdminStore — provided for this component subtree
  - PointMoneyOverviewStore — provided for this component subtree
  - UsageStore — `isBlocked`, `blockReason`, `load`
CALLED_BY:
  - AdminRoutes

COMPONENT_NAME: PointListComponent
TYPE: Gateway
PURPOSE: Dumb money table of rental points (Point, Location with time zone, Status, Cash in drawer, Terminal).
RESPONSIBILITIES:
  - Render `PointMoneyRow[]` with the existing status pill and right-aligned two-decimal money (`—` when unknown).
  - Emit `rowOpen(slug)` on row click or Enter.
SOURCE: `projects/admin/src/app/points/point-list.component.ts`
CALLS:
  - FixedMoneyPipe — rendered in the template
CALLED_BY:
  - PointsPageComponent

COMPONENT_NAME: PointMoneySummaryCardsComponent
TYPE: Gateway
PURPOSE: Dumb summary cards — cash across all drawers, on terminal accounts, deposited to bank this month (collections · terminal settlements).
RESPONSIBILITIES:
  - Render a `PointMoneySummary` view model; `—` for any unknown figure.
SOURCE: `projects/admin/src/app/points/point-money-summary-cards.component.ts`
CALLS:
  - FixedMoneyPipe — rendered in the template
  - formatFixedMoney — helper
  - point-money-messages — helper
CALLED_BY:
  - PointsPageComponent

COMPONENT_NAME: PointCreateDialogComponent
TYPE: Gateway
PURPOSE: "New point" dialog hosting the point profile form in create mode.
RESPONSIBILITIES:
  - Provide its own `PointAdminStore`; close with `{ slug }` on success, `undefined` on cancel.
SOURCE: `projects/admin/src/app/points/point-create-dialog.component.ts`
CALLS:
  - PointProfileFormComponent — rendered in the template
  - PointAdminStore — provided for this component subtree
CALLED_BY:
  - PointsPageComponent

COMPONENT_NAME: PointProfileFormComponent
TYPE: Gateway
PURPOSE: Point profile form (slug, name, country → city → street location, time zone, contacts) in `create` or `edit` (view/edit toggle) mode.
RESPONSIBILITIES:
  - Only the country is editable at first; choosing it enables city, street and time zone. Changing the country clears the city; every country or city choice refills the zone from the city's `suggestedTimeZone` (or the country's `defaultTimeZone`). An unlisted typed city is created on save.
  - Save sends a new location only when the location changed (otherwise the current `geoLocationId`, or the id of a picked saved address, is reused); points without a location or zone show a notice and can be completed.
  - The time zone is a `TimeZoneSelectComponent` limited to the zones of the chosen country.
  - Above the fields, `PointLocationPresetsComponent` offers "Saved addresses" (the unique locations of the existing points); picking one fills country, city, street and that point's time zone.
  - Create or update through `PointAdminStore` with the global toast suppressed; bind `point.slug.duplicate` to the slug field and other field errors via `applyServerErrors`; toast "Rental point saved".
  - Emit `saved(point)` / `cancelled()`.
SOURCE: `projects/admin/src/app/points/point-profile-form.component.ts`
CALLS:
  - PointAdminStore — `create()`, `update()`, `startEdit()`, `cancelEdit()`, `editing`, `saving`.
  - ApiErrorParser — `parse`
  - ErrorMessageResolver — `resolve`
  - NotificationService — `success`, `error`
  - applyServerErrors — helper
  - applyGeoLocationErrors — helper
  - GeoLocationFieldsComponent — rendered in the template
  - TimeZoneSelectComponent — rendered in the template
  - PointLocationPresetsComponent — rendered in the template
  - PointContactUserPickerComponent — rendered in the template
  - suppressErrorNotification — `suppressErrorNotification()`
  - server-errors.util — `applyServerErrors()`, `clearServerErrors()`
CALLED_BY:
  - PointCreateDialogComponent
  - PointProfileTabComponent

COMPONENT_NAME: PointLocationPresetsComponent
TYPE: Utility
PURPOSE: "Saved addresses" dropdown above the point location fields; emits the chosen address.
RESPONSIBILITIES:
  - "Saved addresses" dropdown above the point location fields; emits the chosen address.
SOURCE: `projects/admin/src/app/points/point-location-presets.component.ts`
CALLS:
  - PointAdminStore — `points()`, `locations()`.
CALLED_BY:
  - PointProfileFormComponent

COMPONENT_NAME: PointDetailPageComponent
TYPE: Gateway
PURPOSE: Host of `/points/:slug/{profile|cash|transfers|operations|results}` — header with identity, status and position pills, segmented tabs.
RESPONSIBILITIES:
  - Provide `PointAdminStore`, `PointPositionsStore`, `PointMoneyRefreshFacade`, `StaffNameResolver` for all tabs; drop them on leaving.
  - On slug change: `loadOne(slug)` and `PointPositionsStore.load(slug)` in parallel; unknown slug → "Rental point not found" warning and back to `/points`.
SOURCE: `projects/admin/src/app/points/point-detail-page.component.ts`, `projects/admin/src/app/points/point-detail.routes.ts`
CALLS:
  - PointAdminStore — `loadOne()`, `selected()`.
  - PointPositionsStore — `load()`, `cash()`, `cardTerminal()`.
  - PageHeaderComponent — rendered in the template
  - SegmentedTabsComponent — rendered in the template
  - PointBalancePillComponent — rendered in the template
  - PointMoneyRefreshFacade — provided for this component subtree
  - StaffNameResolver — provided for this component subtree
  - NotificationService — `warn`, `error`
  - ErrorMessageResolver — `resolve`
  - ApiErrorParser — `parse`
CALLED_BY:
  - PointDetailRoutes

COMPONENT_NAME: PointProfileTabComponent
TYPE: Gateway
PURPOSE: Profile tab — point profile form (view/edit) and status actions.
RESPONSIBILITIES:
  - Host `PointProfileFormComponent` (`edit` mode) and `PointStatusActionsComponent` for the host's selected point.
SOURCE: `projects/admin/src/app/points/point-profile-tab.component.ts`
CALLS:
  - PointAdminStore — `selected()`.
  - PointProfileFormComponent — rendered in the template
  - PointStatusActionsComponent — rendered in the template
CALLED_BY:
  - PointDetailRoutes

COMPONENT_NAME: PointOperationsTabComponent
TYPE: Gateway
PURPOSE: Operations tab — movements of one position (Cash / Terminal / Bank) for a required period, filterable by movement types, newest or oldest first, paged.
RESPONSIBILITIES:
  - Provide its own `PointMovementsStore`, configured `{ slug, CASH, current month to date, newest, size 50 }`; reload on a new facade revision.
SOURCE: `projects/admin/src/app/points/point-operations-tab.component.ts`
CALLS:
  - PointMovementsStore — `position`, `setPosition`, `period`, `setPeriod`, `kinds`, `setKinds`, …
  - PointMoneyRefreshFacade — `revision`
  - TimeStore — `getCurrentDate`
  - BusinessPeriod — `currentMonthToDate`
  - PointPeriodFilterComponent — rendered in the template
  - PointMovementTableComponent — rendered in the template
  - PointAdminStore — `selectedSlug`
CALLED_BY:
  - PointDetailRoutes

COMPONENT_NAME: PointResultsTabComponent
TYPE: Gateway
PURPOSE: Results tab — revenue, corrections, result and the two bank transfers (with counts) of one point for a required period.
RESPONSIBILITIES:
  - Provide its own `PointResultsStore`, configured `{ slug, current month to date }`; reload on a new facade revision.
SOURCE: `projects/admin/src/app/points/point-results-tab.component.ts`
CALLS:
  - PointResultsStore — `period`, `setPeriod`, `loading`, `failed`, `figures`, `configure`, …
  - PointMoneyRefreshFacade — `revision`
  - TimeStore — `getCurrentDate`
  - BusinessPeriod — `currentMonthToDate`
  - PointPeriodFilterComponent — rendered in the template
  - FixedMoneyPipe — rendered in the template
  - PointAdminStore — `selected`
CALLED_BY:
  - PointDetailRoutes

COMPONENT_NAME: PointTransfersTabComponent
TYPE: Gateway
PURPOSE: Collections tab (`/points/:slug/transfers`) - read-only history of cash collections and terminal settlements (BANK position movements) with period totals.
RESPONSIBILITIES:
  - Provide its own `PointMovementsStore` (non-accumulate, numbered paginator) configured `{ slug, BANK, current month to date, newest, size 50 }` and `PointResultsStore` for the totals; one `PointPeriodFilterComponent` drives both (`onPeriodChange` -> `setPeriod` on both, page 0); the order toggle only affects the list.
  - Reload both stores on a new facade revision (period and order kept).
  - Header actions: "Collect cash" (point ACTIVE and CASH position > 0; the shift rule of `PointMoneyActionAvailability.collection` is bypassed, amount = `PointPositionsStore.cash()` only) and "Record settlement" (not permanently closed and CARD_TERMINAL > 0); hints under disabled buttons.
  - `onCollect()` opens the money-move dialog through `PointMoneyMoveLauncher`; `done` patches the CASH position; every result goes through `applyOutcome()` (`notifyChanged()`, plus `PointAdminStore.loadOne` on `statusChanged`). `onSettle()` opens the SETTLEMENT dialog (available = CARD_TERMINAL position) through `PointMoneyMoveLauncher`; `done` patches the CARD_TERMINAL position and goes through `applyOutcome()`.
  - No cancel/edit action; a note explains that a mistake is corrected by an adjustment. Any non-collection/settlement kind on the BANK position is shown with its own type name.
SOURCE: `projects/admin/src/app/points/point-transfers-tab.component.ts`
CALLS:
  - PointMovementsStore — `period`, `order`, `setOrder`, `loading`, `failed`, `rows`, …
  - PointResultsStore — `results`, `loading`, `configure`, `reload`, `setPeriod`
  - PointPositionsStore — `cash`, `cardTerminal`, `applyPosition`
  - PointAdminStore — `selected`, `selectedSlug`, `loadOne`
  - PointMoneyRefreshFacade — `revision`, `notifyChanged`
  - PointMoneyMoveLauncher — `open`
  - TimeStore — `getCurrentDate`
  - BusinessPeriod — `currentMonthToDate`
  - PointMoneyActionAvailability — `collection`, `settlement`
  - PointPeriodFilterComponent — rendered in the template
  - PointMovementTableComponent — rendered in the template
  - PointResultsStripComponent — rendered in the template
  - NotificationService — `error`
  - ErrorMessageResolver — `resolve`
  - ApiErrorParser — `parse`
CALLED_BY:
  - PointDetailRoutes

COMPONENT_NAME: PointResultsStripComponent
TYPE: Gateway
PURPOSE: Dumb strip with the period totals "Cash collections" and "Terminal settlements".
RESPONSIBILITIES:
  - Render `PointPeriodResults.collected` and `terminalSettled` with `FixedMoneyPipe`; em-dash while the results are not available (`null`).
SOURCE: `projects/admin/src/app/points/point-results-strip.component.ts`
CALLS:
  - FixedMoneyPipe — rendered in the template
CALLED_BY:
  - PointTransfersTabComponent

COMPONENT_NAME: PointMovementTableComponent
TYPE: Gateway
PURPOSE: The one point-movement table, column presets `operations` | `shift` | `history`.
RESPONSIBILITIES:
  - Date-time, localized type, customer link (`/customers/:id`, em-dash when none), recorded-by name, signed amount (+ green / − red), running balance; `history` shows magnitude and recorded-by under the date.
SOURCE: `projects/admin/src/app/points/point-movement-table.component.ts`
CALLS:
  - FixedMoneyPipe — rendered in the template
  - ShortIdPipe — rendered in the template
  - POINT_MOVEMENT_KIND_LABELS — helper
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - PointCashTabComponent
  - PointOperationsTabComponent
  - PointTransfersTabComponent

COMPONENT_NAME: PointPeriodFilterComponent
TYPE: Gateway
PURPOSE: Required from/to date pair that emits only periods accepted by `PointPeriodRule`.
RESPONSIBILITIES:
  - Show the localized violation message (required / order / more than 366 days) and emit nothing while invalid.
SOURCE: `projects/admin/src/app/points/point-period-filter.component.ts`
CALLS:
  - PointPeriodRule — `validate`
  - POINT_PERIOD_VIOLATION_MESSAGES — helper
CALLED_BY:
  - PointOperationsTabComponent
  - PointResultsTabComponent
  - PointTransfersTabComponent

COMPONENT_NAME: PointBalancePillComponent
TYPE: Gateway
PURPOSE: Header pill "<position> <amount>" (em-dash when unknown).
RESPONSIBILITIES:
  - Render a label and `Money | null` with `FixedMoneyPipe`.
SOURCE: `projects/admin/src/app/points/point-balance-pill.component.ts`
CALLS:
  - FixedMoneyPipe — rendered in the template
CALLED_BY:
  - PointDetailPageComponent

COMPONENT_NAME: PointCashTabComponent
TYPE: Gateway
PURPOSE: Cash tab (`/points/:slug/cash`) — CASH and terminal cards, running-shift breakdown, shift cash movements.
RESPONSIBILITIES:
  - Provide its own `RunningShiftStore` and `PointMovementsStore`; load the shift on entry, configure the list `{ slug, CASH, day of openedAt … today, newest, size 100, notBefore: openedAt, accumulate }`, reload shift and list on a new facade revision.
  - Compute button availability; collection amount = CASH position, falling back to the shift's expected cash while positions are unavailable.
  - `onCollect()` opens the money-move dialog (available = CASH position, fallback shift expected cash) through `PointMoneyMoveLauncher`; `done` patches the CASH position into `PointPositionsStore`; every result goes through `applyOutcome()` (`notifyChanged()`, plus `PointAdminStore.loadOne` on `statusChanged`). `onCloseShift()` opens `ShiftClosureDialogComponent` through `ShiftClosureLauncher` (data `{ pointSlug, pointName, shift }`; `done` / `shiftChanged` go through `applyOutcome()`, so the revision effect reloads the shift and the movements). `onSettle()` opens the same dialog in SETTLEMENT mode (available = CARD_TERMINAL position); `done` patches the CARD_TERMINAL position and goes through `applyOutcome()`.
SOURCE: `projects/admin/src/app/points/point-cash-tab.component.ts`
CALLS:
  - RunningShiftStore — `shift`, `state`, `load`, `shiftId`, `refresh`
  - PointMovementsStore — `loading`, `failed`, `rows`, `hasMore`, `loadMore`, `reload`, …
  - PointPositionsStore — `cash`, `cardTerminal`, `bank`, `applyPosition`
  - PointAdminStore — `selected`, `selectedSlug`, `loadOne`
  - PointMoneyRefreshFacade — `revision`, `notifyChanged`
  - PointMoneyMoveLauncher — `open`
  - ShiftClosureLauncher — `open`
  - TimeStore — `getCurrentDate`
  - BusinessPeriod — `sinceDayOf`
  - PointMoneyActionAvailability — `collection`, `settlement`, `closeShift`
  - PointCashCardComponent — rendered in the template
  - PointTerminalCardComponent — rendered in the template
  - PointMovementTableComponent — rendered in the template
  - PointBankCardComponent — rendered in the template
  - NotificationService — `error`
  - ErrorMessageResolver — `resolve`
  - ApiErrorParser — `parse`
CALLED_BY:
  - PointDetailRoutes

COMPONENT_NAME: PointCashCardComponent
TYPE: Gateway
PURPOSE: Dumb cash-drawer card: CASH position, shift caption, breakdown, "Collect cash" / "Close shift".
RESPONSIBILITIES:
  - Render per shift state (loading / running / none / failed); hide buttons whose availability is `HIDDEN`; show the active-point hint when collection is refused for status. Outputs `collect`, `closeShiftRequested`.
SOURCE: `projects/admin/src/app/points/point-cash-card.component.ts`
CALLS:
  - ShiftBreakdownComponent — rendered in the template
  - FixedMoneyPipe — rendered in the template
CALLED_BY:
  - PointCashTabComponent

COMPONENT_NAME: ShiftClosureDialogComponent
TYPE: Gateway
PURPOSE: Admin dialog that closes a point's running shift with a cash count (Cash tab "Close shift").
RESPONSIBILITIES:
  - Data `{ pointSlug, pointName, shift }`; provides its own `ShiftClosureStore`. State 1: `ShiftCountFormComponent` + Cancel + "Close shift" -> `FinanceConfirmDialogComponent` (Shift / Expected cash / Counted amount / Difference, note "A closed shift cannot be reopened", Back / "Close shift", `execute = ShiftClosureStore.execute()`). State 2 (result): "Shift N closed", expected, counted, difference, closing time, "Done" -> close `{ outcome: 'done' }`; backdrop / Escape disabled in this state.
  - `PointMoneyErrorClassifier.classifyClosure`: `SHIFT_NOT_RUNNING` -> warn "This shift is already closed" and close `{ outcome: 'shiftChanged' }`; `VALIDATION` -> `applyServerErrors` on the counted control; other -> error notification, form kept.
SOURCE: `projects/admin/src/app/points/shift-closure-dialog.component.ts`, `shift-closure-dialog.model.ts`, `shift-closure.launcher.ts`
CALLS:
  - ShiftClosureStore — `closure`, `differenceText`, `setCounted`, `counted`, `submitting`, `init`, …
  - ShiftCountFormComponent — rendered in the template and read with `viewChild()`
  - FinanceConfirmDialogComponent — opened as a dialog
  - PointMoneyErrorClassifier — `classifyClosure`
  - ErrorMessageResolver — `resolve`
  - NotificationService — `warn`, `error`
  - buildShiftClosureConfirm — helper
  - buildShiftClosureRows — helper
  - CancelButtonComponent — rendered in the template
  - BusinessCurrencyStore — `symbol`
CALLED_BY:
  - ShiftClosureLauncher

COMPONENT_NAME: PointTerminalCardComponent
TYPE: Gateway
PURPOSE: Dumb terminal-account card: CARD_TERMINAL position and "Record settlement".
RESPONSIBILITIES:
  - Render the position and the button per availability; show the permanently-closed hint. Output `settle`.
SOURCE: `projects/admin/src/app/points/point-terminal-card.component.ts`
CALLS:
  - FixedMoneyPipe — rendered in the template
CALLED_BY:
  - PointCashTabComponent

COMPONENT_NAME: PointMoneyMoveLauncher
TYPE: Gateway
PURPOSE: Opens the money-move dialog with the caller's injector and shows the success toast.
RESPONSIBILITIES:
  - `open(injector, data)` returns the dialog result (`done` | `statusChanged` | undefined); on `done` shows "Collected: X" (collection) or "Settlement recorded: X" (settlement).
SOURCE: `projects/admin/src/app/points/point-money-move.launcher.ts`
CALLS:
  - NotificationService — `success`
  - PointMoneyMoveDialogComponent — opened as a dialog
  - MatDialog — helper
  - formatFixedMoney — helper
  - BusinessCurrencyStore — `symbol`
CALLED_BY:
  - PointCashTabComponent
  - PointTransfersTabComponent

COMPONENT_NAME: PointMoneyMoveDialogComponent
TYPE: Gateway
PURPOSE: Admin form dialog for a cash collection or a terminal settlement (`data.operation`).
RESPONSIBILITIES:
  - Show point, read-only source, destination "Bank account" and available amount; amount field with "All" and live "Remaining: X"; submit opens `FinanceConfirmDialogComponent`.
  - Map failures with `PointMoneyErrorClassifier`: insufficient funds -> available / validators / position updated and a server error under the amount; point not active / permanently closed -> toast and close with `statusChanged`; validation -> `applyServerErrors`; other -> toast.
  - SETTLEMENT mode adds `PointSettlementDateFieldComponent` (required statement date, `max` = today from `TimeStore`, `notFutureDateValidator`; form control `statementDate` so backend field errors bind) and passes the date to `PointMoneyMoveStore.execute(amount, statementDate)`; the confirmation shows it as `dd.MM.yyyy`.
SOURCE: `projects/admin/src/app/points/point-money-move-dialog.component.ts`, `point-money-move.meta.ts`, `point-money-move-confirm.ts`, `point-money-move.model.ts`, `point-settlement-date-field.component.ts`
CALLS:
  - PointMoneyMoveStore — `available`, `remaining`, `init`, `setAmount`, `execute`, `applyAvailable`
  - FinanceConfirmDialogComponent — opened as a dialog
  - PointMoneyErrorClassifier — `classify`
  - ErrorMessageResolver — `resolve`
  - NotificationService — `error`
  - PointPositionsStore — injected dependency
  - PointSettlementDateFieldComponent — rendered in the template
  - TimeStore — `getCurrentDate`
  - moneyAmountValidators — helper
  - notFutureDateValidator — helper
  - CancelButtonComponent — rendered in the template
  - FixedMoneyPipe — rendered in the template
  - MaxDecimalsDirective — rendered in the template
  - BusinessCurrencyStore — `symbol`
  - makeMoney — `makeMoney()`
  - server-errors.util — `applyServerErrors()`
  - AmountValidators — `moneyAmountValidators()`, `notFutureDateValidator()`
CALLED_BY:
  - PointMoneyMoveLauncher

COMPONENT_NAME: PointMoneyMoveStore
TYPE: Store
PURPOSE: Dialog-scoped state and command of a point-money write.
RESPONSIBILITIES:
  - State `available`, `amount`; computed `remaining` (`available - amount` while valid, else `available`).
  - `init(operation, pointSlug, available)`; `execute(amount, statementDate | null)`: key from `IdempotentAttempt` over `{ amount, statementDate }`, `PointFinanceService.recordCollection` or (SETTLEMENT) `recordSettlement`, attempt settled definitive on success or by `IdempotentAttempt.outcomeOf(error)`.
SOURCE: `projects/admin/src/app/points/point-money-move.store.ts`
CALLS:
  - PointFinanceService — `recordSettlement`, `recordCollection`
  - IdempotentAttempt — instantiated
  - PointFinanceMapper — `sum`
  - makeMoney — `makeMoney()`
CALLED_BY:
  - PointMoneyMoveDialogComponent

COMPONENT_NAME: PointSettlementDateFieldComponent
TYPE: Gateway
PURPOSE: Dumb statement-date picker of the settlement dialog.
RESPONSIBILITIES:
  - Inputs `control` (`FormControl<Date | null>`) and `max`; Material datepicker (`provideNativeDateAdapter`); renders required / future-date / server errors.
SOURCE: `projects/admin/src/app/points/point-settlement-date-field.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - PointMoneyMoveDialogComponent

COMPONENT_NAME: FinanceConfirmDialogComponent
TYPE: Gateway
PURPOSE: Generic stacked confirmation for point-money commands (collection, settlement, later operator collection and shift closure).
RESPONSIBILITIES:
  - Render label/value rows and a note; Back closes with `undefined`; Confirm runs the deferred `execute` once with progress and `disableClose`, then closes `{ ok: true, result }` or `{ ok: false, error: ApiError }`.
SOURCE: `projects/shared/src/shared/components/finance-confirm-dialog/finance-confirm-dialog.component.ts`
CALLS:
  - ApiErrorParser — `parse`
CALLED_BY:
  - OperatorCashCollectionComponent
  - OperatorShiftClosureComponent
  - PointMoneyMoveDialogComponent
  - ShiftClosureDialogComponent

COMPONENT_NAME: IdempotentAttempt
TYPE: Utility
PURPOSE: Body `idempotencyKey` lifecycle for point-money writes (one plain instance per dialog).
RESPONSIBILITIES:
  - `keyFor(payload)` reuses the key only when the payload is unchanged and the last outcome was indeterminate (status 0 / 408 / 5xx / non-HTTP error); otherwise a new UUID. `settle(outcome)`; `outcomeOf(error)`.
SOURCE: `projects/shared/src/shared/utils/idempotent-attempt.ts`
CALLS:
  - NONE
CALLED_BY:
  - OperatorCollectionStore
  - PointMoneyMoveStore
  - ShiftClosureStore

COMPONENT_NAME: PointMoneyErrorClassifier
TYPE: Utility
PURPOSE: Maps a parsed `ApiError` of a point-money write to a UI outcome.
RESPONSIBILITIES:
  - `INSUFFICIENT_CASH` (`finance.point.insufficient_cash`, position = `params.cashPosition`), `INSUFFICIENT_TERMINAL` (`finance.point.insufficient_terminal`, `params.cardTerminalPosition`), `POINT_NOT_ACTIVE`, `POINT_PERMANENTLY_CLOSED`, `SCOPE`, `VALIDATION`, `OTHER`. `SHIFT_NOT_RUNNING` (`finance.shift.not_running`); `classifyClosure(error)` additionally maps an otherwise-unclassified 409 / 422 to `SHIFT_NOT_RUNNING` (closure flows only, assumption A5).
SOURCE: `projects/shared/src/shared/utils/point-money-error.classifier.ts`
CALLS:
  - makeMoney — `makeMoney()`
  - ErrorCode — helper
CALLED_BY:
  - OperatorCashCollectionComponent
  - OperatorShiftClosureComponent
  - PointMoneyMoveDialogComponent
  - ShiftClosureDialogComponent

COMPONENT_NAME: PointSelectComponent
TYPE: Utility
PURPOSE: Multi-select of rental points for the analytics filter.
RESPONSIBILITIES:
  - Offer the points of `PointAdminStore`.
  - Emit `valueChange` with the selected slugs.
SOURCE: `projects/admin/src/app/analytics/point-select.component.ts`
CALLS:
  - PointAdminStore — `points`, `load`
CALLED_BY:
  - AnalyticsPageComponent

COMPONENT_NAME: BusinessSettingPointsComponent
TYPE: Gateway
PURPOSE: Per-point values of one business setting, with change and reset per rental point.
RESPONSIBILITIES:
  - List every point with its effective value.
  - Open the shared setting dialog for a point.
  - Confirm and send a reset to the business value, reloading the list on failure.
SOURCE: `projects/admin/src/app/business/business-setting-points.component.ts`
CALLS:
  - BusinessSettingsStore — `busyKeys`, `reset`, `load`
  - PointAdminStore — `points`
  - NotificationService — `success`, `error`
  - SettingValueDialogComponent — opened as a dialog
  - ConfirmDialogComponent — opened as a dialog
  - ApiErrorParser — `parse`
CALLED_BY:
  - BusinessSettingListComponent

COMPONENT_NAME: ExportsPageComponent
TYPE: Gateway
PURPOSE: Page `/exports`: data exports of the signed-in business.
RESPONSIBILITIES:
  - Host the shared exports panel without a client slug.
SOURCE: `projects/admin/src/app/exports/exports-page.component.ts`
CALLS:
  - ClientExportsPanelComponent — rendered in the template
CALLED_BY:
  - AdminRoutes

COMPONENT_NAME: PointBankCardComponent
TYPE: Utility
PURPOSE: Bank balance card of the point money area.
RESPONSIBILITIES:
  - Render the bank amount or its absence.
SOURCE: `projects/admin/src/app/points/point-bank-card.component.ts`
CALLS:
  - FixedMoneyPipe — rendered in the template
CALLED_BY:
  - PointCashTabComponent

COMPONENT_NAME: PointContactUserPickerComponent
TYPE: Utility
PURPOSE: Autocomplete that picks a staff user as a point contact.
RESPONSIBILITIES:
  - Load users on first open.
  - Emit `picked`.
SOURCE: `projects/admin/src/app/points/point-contact-user-picker.component.ts`
CALLS:
  - ManagedUserStore — `users`, `loading`, `load`
CALLED_BY:
  - PointProfileFormComponent

COMPONENT_NAME: PointStatusActionsComponent
TYPE: Utility
PURPOSE: Lifecycle actions of a rental point.
RESPONSIBILITIES:
  - Change the point status.
  - Confirm before a permanent closure.
SOURCE: `projects/admin/src/app/points/point-status-actions.component.ts`
CALLS:
  - PointAdminStore — `saving`, `changeStatus`
  - NotificationService — `success`
  - ConfirmDialogComponent — opened as a dialog
CALLED_BY:
  - PointProfileTabComponent

COMPONENT_NAME: ShiftClosureLauncher
TYPE: Service
PURPOSE: Opens the shift closure dialog with one standard width.
RESPONSIBILITIES:
  - Return the dialog result as an observable.
SOURCE: `projects/admin/src/app/points/shift-closure.launcher.ts`
CALLS:
  - ShiftClosureDialogComponent — opened as a dialog
CALLED_BY:
  - PointCashTabComponent

COMPONENT_NAME: TariffFiltersComponent
TYPE: Utility
PURPOSE: Filter bar of the tariff list.
RESPONSIBILITIES:
  - Emit `filtersChange` with the patched filter.
  - Offer the equipment types of the global lookup.
SOURCE: `projects/admin/src/app/tariffs/tariff-filters.component.ts`
CALLS:
  - EquipmentTypeStore — `types`
CALLED_BY:
  - TariffListComponent

COMPONENT_NAME: UsagePageComponent
TYPE: Gateway
PURPOSE: Page `/usage`: how much of each subscription limit the business uses.
RESPONSIBILITIES:
  - Load usage on init.
  - Compute the percentage of every limited dimension.
SOURCE: `projects/admin/src/app/usage/usage-page.component.ts`
CALLS:
  - UsageStore — `load`
CALLED_BY:
  - AdminRoutes

### Admin catalogue file import and export

COMPONENT_NAME: CatalogFileDownloadService
TYPE: Service
PURPOSE: Downloads a catalogue spreadsheet (template or export) as a blob with its file name.
RESPONSIBILITIES:
  - Issue a direct `HttpClient` GET for `api/{resourcePath}` with the global toast suppressed.
  - Turn a blob error body back into a parsable backend error.
SOURCE: `projects/admin/src/app/catalog-file/catalog-file-download.service.ts`
CALLS:
  - HttpClient — transport.
  - CatalogFileMapper — `downloadFromResponse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - CustomerCatalogFileService
  - EquipmentCatalogFileService
  - EquipmentTypeCatalogFileService
  - RentalPointCatalogFileService
  - TariffCatalogFileService

COMPONENT_NAME: CatalogFileDropzoneComponent
TYPE: Utility
PURPOSE: File picker with drag and drop for a catalogue spreadsheet.
RESPONSIBILITIES:
  - Emit `fileChange` with the picked or dropped file or null.
  - Show the size limit.
SOURCE: `projects/admin/src/app/catalog-file/catalog-file-dropzone.component.ts`
CALLS:
  - FileSizePipe — rendered in the template
CALLED_BY:
  - CatalogFilePanelComponent

COMPONENT_NAME: CatalogFilePanelComponent
TYPE: Gateway
PURPOSE: Export and import panel shared by every catalogue file page.
RESPONSIBILITIES:
  - Configure `CatalogFileStore` from the `config` input.
  - Drive choose, check (dry run), confirm and load.
  - Emit `committed` after a successful load.
SOURCE: `projects/admin/src/app/catalog-file/catalog-file-panel.component.ts`
CALLS:
  - CatalogFileStore — `report`, `configure`, `commitCount`, `phase`, `load`
  - SegmentedTabsComponent — rendered in the template
  - CatalogFileDropzoneComponent — rendered in the template
  - CatalogImportChangesTableComponent — rendered in the template
  - CatalogImportErrorsTableComponent — rendered in the template
  - CatalogImportStatusBannerComponent — rendered in the template and read with `viewChild()`
  - CatalogImportTotalsComponent — rendered in the template
  - ConfirmDialogComponent — opened as a dialog
CALLED_BY:
  - CustomerFilePageComponent
  - EquipmentFilePageComponent
  - EquipmentTypeFilePageComponent
  - PointFilePageComponent
  - TariffFilePageComponent

COMPONENT_NAME: CatalogFileMapper
TYPE: Utility
PURPOSE: Converts catalogue import and download responses into the UI report and file.
RESPONSIBILITIES:
  - `reportFromResponse` maps an import report.
  - `reportFromProblem` extracts the row errors from an error body.
  - `downloadFromResponse` reads the blob and file name.
SOURCE: `projects/admin/src/app/catalog-file/catalog-file.mapper.ts`
CALLS:
  - NONE
CALLED_BY:
  - CatalogFileDownloadService
  - CatalogFileStore
  - CustomerCatalogFileService
  - EquipmentCatalogFileService
  - EquipmentTypeCatalogFileService
  - RentalPointCatalogFileService
  - TariffCatalogFileService

COMPONENT_NAME: CatalogFileStore
TYPE: Store
PURPOSE: State machine of one catalogue file import: idle, chosen, checking, clean, invalid, refused, busy, committing, committed.
RESPONSIBILITIES:
  - Pre-check the file, then run the import in `DRY_RUN` and only then in `COMMIT` mode.
  - Allow loading only the exact file that passed the check and has changes.
  - Offer a retry when the backend answers `CATALOG_FILE_BUSY`.
  - Download the template and the export.
SOURCE: `projects/admin/src/app/catalog-file/catalog-file.store.ts`
CALLS:
  - ErrorMessageResolver — `resolveCatalogFile`
  - NotificationService — `error`
  - ApiErrorParser — `parse`
  - CatalogFileMapper — `reportFromProblem`
CALLED_BY:
  - CatalogFilePanelComponent

COMPONENT_NAME: CatalogImportChangesTableComponent
TYPE: Utility
PURPOSE: Paged table of the rows an import creates, updates, removes or leaves unchanged.
RESPONSIBILITIES:
  - Hide or show unchanged rows.
  - Translate column names with `fieldLabels`.
SOURCE: `projects/admin/src/app/catalog-file/catalog-import-changes-table.component.ts`
CALLS:
  - PaginatorComponent — rendered in the template
CALLED_BY:
  - CatalogFilePanelComponent

COMPONENT_NAME: CatalogImportErrorsTableComponent
TYPE: Utility
PURPOSE: Paged table of invalid spreadsheet cells.
RESPONSIBILITIES:
  - Localize each cell error.
  - Copy a cell address to the clipboard.
SOURCE: `projects/admin/src/app/catalog-file/catalog-import-errors-table.component.ts`
CALLS:
  - PaginatorComponent — rendered in the template
  - ErrorMessageResolver — `resolveCatalogCell`
  - NotificationService — `success`
CALLED_BY:
  - CatalogFilePanelComponent

COMPONENT_NAME: CatalogImportStatusBannerComponent
TYPE: Utility
PURPOSE: Status banner of the import with optional retry and dismiss.
RESPONSIBILITIES:
  - Emit `retry` and `dismiss`.
SOURCE: `projects/admin/src/app/catalog-file/catalog-import-status-banner.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - CatalogFilePanelComponent

COMPONENT_NAME: CatalogImportTotalsComponent
TYPE: Utility
PURPOSE: Created, updated, removed and unchanged totals of an import report.
RESPONSIBILITIES:
  - Word the totals for a check or for a completed load.
SOURCE: `projects/admin/src/app/catalog-file/catalog-import-totals.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - CatalogFilePanelComponent

COMPONENT_NAME: CustomerCatalogFileService
TYPE: Service
PURPOSE: Template, export and import requests of the customer catalogue file.
RESPONSIBILITIES:
  - Download the template and export.
  - Import a file in the given mode and map the report.
SOURCE: `projects/admin/src/app/customers/customer-catalog-file.service.ts`
CALLS:
  - CatalogFileDownloadService — `download`
  - CatalogFileMapper — `reportFromResponse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - CustomerFilePageComponent

COMPONENT_NAME: CustomerFilePageComponent
TYPE: Gateway
PURPOSE: Page `/customers/file`: import and export of customers.
RESPONSIBILITIES:
  - Pass the customer catalogue configuration to the panel.
  - Navigate back to the list.
SOURCE: `projects/admin/src/app/customers/customer-file-page.component.ts`
CALLS:
  - Router — navigation.
  - PageHeaderComponent — rendered in the template
  - CatalogFilePanelComponent — rendered in the template
  - CustomerCatalogFileService — `template`, `export`, `importFile`
CALLED_BY:
  - AdminRoutes

COMPONENT_NAME: EquipmentTypeCatalogFileService
TYPE: Service
PURPOSE: Template, export and import requests of the equipment-type catalogue file.
RESPONSIBILITIES:
  - Download the template and export.
  - Import a file in the given mode and map the report.
SOURCE: `projects/admin/src/app/equipment-types/equipment-type-catalog-file.service.ts`
CALLS:
  - CatalogFileDownloadService — `download`
  - CatalogFileMapper — `reportFromResponse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - EquipmentTypeFilePageComponent

COMPONENT_NAME: EquipmentTypeFilePageComponent
TYPE: Gateway
PURPOSE: Page `/equipment-types/file`: import and export of equipment types.
RESPONSIBILITIES:
  - Pass the catalogue configuration to the panel.
  - Refresh the equipment-type lookup after a load.
SOURCE: `projects/admin/src/app/equipment-types/equipment-type-file-page.component.ts`
CALLS:
  - Router — navigation.
  - PageHeaderComponent — rendered in the template
  - CatalogFilePanelComponent — rendered in the template
  - EquipmentTypeCatalogFileService — `template`, `export`, `importFile`
  - EquipmentTypeStore — `load`
CALLED_BY:
  - AdminRoutes

COMPONENT_NAME: EquipmentCatalogFileService
TYPE: Service
PURPOSE: Template, export and import requests of the equipment catalogue file.
RESPONSIBILITIES:
  - Download the template and export.
  - Import a file in the given mode and map the report.
SOURCE: `projects/admin/src/app/equipment/equipment-catalog-file.service.ts`
CALLS:
  - CatalogFileDownloadService — `download`
  - CatalogFileMapper — `reportFromResponse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - EquipmentFilePageComponent

COMPONENT_NAME: EquipmentFilePageComponent
TYPE: Gateway
PURPOSE: Page `/equipment/file`: import and export of equipment units.
RESPONSIBILITIES:
  - Pass the catalogue configuration to the panel.
  - Navigate back to the list.
SOURCE: `projects/admin/src/app/equipment/equipment-file-page.component.ts`
CALLS:
  - Router — navigation.
  - PageHeaderComponent — rendered in the template
  - CatalogFilePanelComponent — rendered in the template
  - EquipmentCatalogFileService — `template`, `export`, `importFile`
CALLED_BY:
  - AdminRoutes

COMPONENT_NAME: PointFilePageComponent
TYPE: Gateway
PURPOSE: Page `/points/file`: import and export of rental points.
RESPONSIBILITIES:
  - Pass the catalogue configuration to the panel.
  - Navigate back to the list.
SOURCE: `projects/admin/src/app/points/point-file-page.component.ts`
CALLS:
  - Router — navigation.
  - PageHeaderComponent — rendered in the template
  - CatalogFilePanelComponent — rendered in the template
  - RentalPointCatalogFileService — `template`, `export`, `importFile`
CALLED_BY:
  - AdminRoutes

COMPONENT_NAME: RentalPointCatalogFileService
TYPE: Service
PURPOSE: Template, export and import requests of the rental-point catalogue file.
RESPONSIBILITIES:
  - Download the template and export.
  - Import a file in the given mode and map the report.
SOURCE: `projects/admin/src/app/points/rental-point-catalog-file.service.ts`
CALLS:
  - CatalogFileDownloadService — `download`
  - CatalogFileMapper — `reportFromResponse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - PointFilePageComponent

COMPONENT_NAME: TariffCatalogFileService
TYPE: Service
PURPOSE: Template, export and import requests of the tariff catalogue file.
RESPONSIBILITIES:
  - Download the template and export.
  - Import a file in the given mode and map the report.
SOURCE: `projects/admin/src/app/tariffs/tariff-catalog-file.service.ts`
CALLS:
  - CatalogFileDownloadService — `download`
  - CatalogFileMapper — `reportFromResponse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - TariffFilePageComponent

COMPONENT_NAME: TariffFilePageComponent
TYPE: Gateway
PURPOSE: Page `/tariffs/file`: import and export of tariffs.
RESPONSIBILITIES:
  - Pass the catalogue configuration to the panel.
  - Navigate back to the list.
SOURCE: `projects/admin/src/app/tariffs/tariff-file-page.component.ts`
CALLS:
  - Router — navigation.
  - PageHeaderComponent — rendered in the template
  - CatalogFilePanelComponent — rendered in the template
  - TariffCatalogFileService — `template`, `export`, `importFile`
CALLED_BY:
  - AdminRoutes

### Operator feature components

COMPONENT_NAME: RentalDashboardComponent
TYPE: Gateway
PURPOSE: Operator landing screen hosting the active and history rental tabs.
RESPONSIBILITIES:
  - Mirror the selected tab into a query parameter.
  - Provide the shared `RentalListStore` and delegate refresh to the active tab.
SOURCE: `projects/operator/src/app/dashboard/rental-dashboard.component.ts`
CALLS:
  - RentalActiveTabComponent — active rentals tab.
  - RentalHistoryTabComponent — history tab.
  - SegmentedTabsComponent — tab bar.
  - Router — tab query parameter.
  - RentalListStore — provided for this component subtree
  - PageHeaderComponent — rendered in the template
CALLED_BY:
  - OperatorRoutes

COMPONENT_NAME: RentalActiveTabComponent
TYPE: Gateway
PURPOSE: Active-rentals tab implementing the refreshable-tab contract.
RESPONSIBILITIES:
  - Load active rentals and expose `refresh()` / `isLoading` to the parent.
SOURCE: `projects/operator/src/app/dashboard/rental-active-tab.component.ts`
CALLS:
  - RentalListStore — `loadActive(pointSlug)`, `reloadActive()`, `activeRentals()`, `isLoadingActive()`.
  - CurrentPointStore — `currentSlug()` passed as `pointSlug`.
  - RentalActiveCardListComponent — card list.
CALLED_BY:
  - RentalDashboardComponent

COMPONENT_NAME: RentalHistoryTabComponent
TYPE: Gateway
PURPOSE: History tab with draft/debt/date filters.
RESPONSIBILITIES:
  - Load history by filter or date range and mirror the filter into the URL.
SOURCE: `projects/operator/src/app/dashboard/rental-history-tab.component.ts`
CALLS:
  - RentalListStore — `loadByFilter()`, `loadHistory()`, `reloadHistory()`, history signals.
  - CurrentPointStore — `currentSlug()` passed as `pointSlug`.
  - RentalHistoryCardListComponent — card list.
  - Router — filter query parameter.
  - SegmentedTabsComponent — rendered in the template
CALLED_BY:
  - RentalDashboardComponent

COMPONENT_NAME: RentalActiveCardListComponent
TYPE: Utility
PURPOSE: Presentational list of active rental cards.
RESPONSIBILITIES:
  - Render one card per item with a loading state.
SOURCE: `projects/operator/src/app/dashboard/rental-active-card-list.component.ts`
CALLS:
  - RentalCardComponent — card rendering.
CALLED_BY:
  - RentalActiveTabComponent

COMPONENT_NAME: RentalHistoryCardListComponent
TYPE: Gateway
PURPOSE: History card list with the debt write-off action.
RESPONSIBILITIES:
  - Render history cards and confirm debt write-off.
  - Report the outcome and reload the list.
SOURCE: `projects/operator/src/app/dashboard/rental-history-card-list.component.ts`
CALLS:
  - RentalListStore — `writeOffDebt()`, `reloadHistory()`, history signals.
  - ConfirmDialogComponent — destructive confirmation.
  - NotificationService — outcome reporting.
  - RentalCardComponent — card rendering.
  - RentalActionErrorNotifier — `notify`
CALLED_BY:
  - RentalHistoryTabComponent

COMPONENT_NAME: RentalCardComponent
TYPE: Utility
PURPOSE: Single rental card that routes by rental status.
RESPONSIBILITIES:
  - Render the rental summary and status badge.
  - Navigate to edit, agreement or detail depending on status; emit `writeOffRequested`.
SOURCE: `projects/operator/src/app/dashboard/rental-card.component.ts`
CALLS:
  - Router — status-dependent navigation.
  - DurationPipe — rendered in the template
  - EquipmentBadgeComponent — rendered in the template
  - CurrentPointStore — `nameBySlug`
CALLED_BY:
  - RentalActiveCardListComponent
  - RentalHistoryCardListComponent

COMPONENT_NAME: RentalCreateComponent
TYPE: Gateway
PURPOSE: Rental creation wizard and DI root for the whole create flow.
RESPONSIBILITIES:
  - Provide the rental store graph shared by every step and child.
  - Switch between step 1 and step 2 and skip step 1 when editing an existing draft.
  - Redirect to signing or detail when the loaded rental is no longer a draft.
SOURCE: `projects/operator/src/app/rental-create/rental-create.component.ts`
CALLS:
  - RentalStore — `loadDetail()`, status and version signals.
  - RentalStep1Component — customer selection step.
  - RentalStep2Component — composition step.
  - Router — redirect by rental status.
  - BatchRentalPropertyStore — provided for this component subtree
  - CustomerFinanceStore — provided for this component subtree
  - RentalCostCalculationStore — provided for this component subtree
  - RentalTransactionsStore — provided for this component subtree
  - RentalValidationStore — provided for this component subtree
  - RentalDetailRefreshFacade — provided for this component subtree
CALLED_BY:
  - OperatorRoutes

COMPONENT_NAME: RentalStep1Component
TYPE: Utility
PURPOSE: Step 1 — pick or create the customer.
RESPONSIBILITIES:
  - Seed the search box from the current customer and write the selection into the store.
  - Emit `customerSelected` to advance the wizard.
SOURCE: `projects/operator/src/app/rental-create/step1/rental-step1.component.ts`
CALLS:
  - RentalStore — `customer()`, `setCustomer()`.
  - CustomerSearchInputComponent — search and inline create.
CALLED_BY:
  - RentalCreateComponent

COMPONENT_NAME: CustomerSearchInputComponent
TYPE: Utility
PURPOSE: Phone-number customer autocomplete with an inline create affordance.
RESPONSIBILITIES:
  - Search customers through its own scoped list store.
  - Reveal the inline create form for an unknown number and emit the chosen customer.
SOURCE: `projects/operator/src/app/rental-create/step1/customer-search-input.component.ts`
CALLS:
  - CustomerListStore — `search()`, `customers()`.
  - CustomerSearchOptionComponent — option rendering.
  - CustomerCreateInlineFormComponent — inline creation.
  - PhoneCharactersOnlyDirective — rendered in the template
CALLED_BY:
  - OtherPointReturnTabComponent
  - RentalStep1Component

COMPONENT_NAME: CustomerSearchOptionComponent
TYPE: Utility
PURPOSE: Single autocomplete option for a customer.
RESPONSIBILITIES:
  - Render the customer identity line.
SOURCE: `projects/operator/src/app/rental-create/step1/customer-search-option.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - CustomerSearchInputComponent

COMPONENT_NAME: CustomerCreateInlineFormComponent
TYPE: Utility
PURPOSE: Inline customer creation form seeded with the searched phone number.
RESPONSIBILITIES:
  - Build and validate the customer form through the shared form provider.
  - Create the customer and emit it upward.
SOURCE: `projects/operator/src/app/rental-create/step1/customer-create-inline-form.component.ts`
CALLS:
  - CustomerStore — `create()`, `saving()`.
  - CustomerFormProvider — form construction and write extraction.
  - MatSnackBar — failure message.
  - PhoneCharactersOnlyDirective — rendered in the template
CALLED_BY:
  - CustomerSearchInputComponent

COMPONENT_NAME: RentalStep2Component
TYPE: Gateway
PURPOSE: Step 2 — compose equipment, duration and price, then send the rental to signing.
RESPONSIBILITIES:
  - Add and remove equipment items; auto-save the draft on the first item and rewrite the URL to the edit route.
  - Open top-up and withdraw dialogs when the balance is short.
  - Proceed to signing, save the draft or cancel the rental.
SOURCE: `projects/operator/src/app/rental-create/step2/rental-step2.component.ts`
CALLS:
  - RentalStore — equipment mutation, `save()`, `proceedToSigning()`, `cancelRental()`, `reset()`.
  - RentalValidationStore — balance shortfall.
  - CustomerFinanceStore — balance.
  - RentalDetailRefreshFacade — `refreshFinancials()`.
  - TopUpDialogComponent — money movements.
  - WithdrawDialogComponent — money movements.
  - CancelRentalDialogComponent — cancellation confirmation.
  - RentalCustomerPanelComponent — sections.
  - RentalEquipmentSectionComponent (create flow) — sections.
  - RentalReservedPanelComponent — sections.
  - RentalDurationControlComponent — sections.
  - RentalCostFooterComponent — sections.
  - NotificationService — outcome reporting.
  - Router — navigate to signing and rewrite the draft URL.
  - Location — navigate to signing and rewrite the draft URL.
  - CardStackComponent — rendered in the template
  - RentalActionErrorNotifier — `notify`
CALLED_BY:
  - RentalCreateComponent

COMPONENT_NAME: RentalCustomerPanelComponent
TYPE: Utility
PURPOSE: Collapsible customer panel shared by the create, detail and return screens.
RESPONSIBILITIES:
  - Render the customer identity, rating and balance sufficiency.
  - Emit top-up, withdraw and open-profile intents.
SOURCE: `projects/operator/src/app/rental-create/step2/rental-customer-panel.component.ts`
CALLS:
  - CustomerRatingService — `getRating()`.
  - CustomerPanelHeaderComponent — header rendering.
  - TopUpButtonComponent — rendered in the template
  - WithdrawButtonComponent — rendered in the template
  - CustomerCommentsListComponent — rendered in the template
  - RentalStore — through `RENTAL_STORE_TOKEN`
CALLED_BY:
  - RentalDetailComponent
  - RentalStep2Component
  - ReturnEquipmentScreenComponent

COMPONENT_NAME: RentalEquipmentSectionComponent (create flow)
TYPE: Utility
PURPOSE: Equipment search, QR scan and selection list for rental composition.
RESPONSIBILITIES:
  - Search available equipment through its own scoped search store.
  - Resolve scanned UIDs to equipment items.
  - Emit `itemAdded` and `itemRemoved`.
SOURCE: `projects/operator/src/app/rental-create/step2/rental-equipment-section.component.ts`
CALLS:
  - EquipmentSearchStore — `search()`, results.
  - EquipmentScanResolverService — `resolve(uid)`.
  - RentalStore — duration for price display.
  - RentalCostCalculationStore — per-unit breakdowns.
  - EquipmentUnitViewModelMapper — card view models.
  - QrScanDialogComponent — camera scan.
  - EquipmentSearchOptionComponent — presentation.
  - EquipmentUnitCardComponent — presentation.
  - CardStackComponent — rendered in the template
CALLED_BY:
  - AddEquipmentDialogComponent
  - RentalStep2Component

COMPONENT_NAME: RentalReservedPanelComponent
TYPE: Utility
PURPOSE: Collapsible panel showing the funds reserved for the rental.
RESPONSIBILITIES:
  - Render the reserved amount, transaction list and error state.
SOURCE: `projects/operator/src/app/rental-create/step2/rental-reserved-panel.component.ts`
CALLS:
  - RentalTransactionsStore — `transactions()`, `reserved()`, `reload()`.
  - RentalReservedPanelHeaderComponent — header rendering.
  - TransactionListItemComponent — row rendering.
CALLED_BY:
  - RentalDetailComponent
  - RentalStep2Component

COMPONENT_NAME: RentalReservedPanelHeaderComponent
TYPE: Utility
PURPOSE: Header row of the reserved-funds panel.
RESPONSIBILITIES:
  - Render the count and reserved amount; emit `toggled`.
SOURCE: `projects/operator/src/app/rental-create/step2/rental-reserved-panel-header.component.ts`
CALLS:
  - MoneyPipe — rendered in the template
CALLED_BY:
  - RentalReservedPanelComponent

COMPONENT_NAME: RentalCostFooterComponent
TYPE: Utility
PURPOSE: Sticky footer with the live estimate, price mode controls and the primary actions.
RESPONSIBILITIES:
  - Render the estimate, projected balance and proceed eligibility.
  - Write price mode, discount and fixed price into the rental store.
  - Emit next, save-draft, top-up and cancel intents.
SOURCE: `projects/operator/src/app/rental-create/step2/rental-cost-footer.component.ts`
CALLS:
  - RentalStore — price mode and price setters, saving flag.
  - RentalCostCalculationStore — `estimate()`, `isCalculating()`.
  - RentalValidationStore — `canProceed()`, `projectedBalance()`, balance sufficiency.
  - RentalPriceControlComponent — price mode UI.
  - RentalBalanceWarningComponent — shortfall warning.
  - MoneyPipe — rendered in the template
CALLED_BY:
  - RentalStep2Component

COMPONENT_NAME: EquipmentSearchOptionComponent
TYPE: Utility
PURPOSE: Single autocomplete option for an equipment unit.
RESPONSIBILITIES:
  - Render the unit identity with query highlighting.
SOURCE: `projects/operator/src/app/rental-create/step2/equipment-search-option.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - RentalEquipmentSectionComponent (create flow)

COMPONENT_NAME: RentalDurationControlComponent
TYPE: Utility
PURPOSE: Duration control adapting the snap-point slider to the rental store.
RESPONSIBILITIES:
  - Read the duration from the store and write back the snapped value.
SOURCE: `projects/operator/src/app/rental-create/step2/duration/rental-duration-control.component.ts`
CALLS:
  - RentalStore — `durationMinutes()`, `setDurationMinutes()`.
  - DurationSliderComponent — slider UI.
CALLED_BY:
  - RentalStep2Component

COMPONENT_NAME: DurationSliderComponent
TYPE: Utility
PURPOSE: Snap-point duration slider.
RESPONSIBILITIES:
  - Render the slider over the snap points and emit `valueChange`.
SOURCE: `projects/operator/src/app/rental-create/step2/duration/duration-slider.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - RentalDurationControlComponent

COMPONENT_NAME: DurationInputComponent
TYPE: Utility
PURPOSE: Numeric duration input. Currently unreferenced anywhere in the workspace.
RESPONSIBILITIES:
  - Render a bounded numeric duration input and emit `valueChange`.
SOURCE: `projects/operator/src/app/rental-create/step2/duration/duration-input.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - NONE

COMPONENT_NAME: RentalBalanceWarningComponent
TYPE: Utility
PURPOSE: Balance-shortfall warning with a top-up call to action.
RESPONSIBILITIES:
  - Render the shortfall and emit `topUpRequested`.
SOURCE: `projects/operator/src/app/rental-create/step3/rental-balance-warning.component.ts`
CALLS:
  - RentalValidationStore — `isBalanceSufficient()`, `balanceShortfall()`.
  - MoneyPipe — rendered in the template
  - TopUpButtonComponent — rendered in the template
CALLED_BY:
  - RentalCostFooterComponent

COMPONENT_NAME: RentalPriceControlComponent
TYPE: Utility
PURPOSE: Price-mode control switching between full, discount and fixed pricing.
RESPONSIBILITIES:
  - Render the mode selector with its sub-inputs and emit the pricing draft.
SOURCE: `projects/operator/src/app/pricing/rental-price-control.component.ts`
CALLS:
  - DiscountPercentInputComponent — discount entry.
  - FixedPriceInputComponent — fixed price entry.
  - MoneyPipe — rendered in the template
  - SegmentedTabsComponent — rendered in the template
  - BusinessCurrencyStore — `symbol`
  - makeMoney — `makeMoney()`
CALLED_BY:
  - ChangePriceSheetComponent
  - RentalCostFooterComponent

COMPONENT_NAME: FixedPriceInputComponent
TYPE: Utility
PURPOSE: Fixed-price numeric entry.
RESPONSIBILITIES:
  - Render the amount input with currency and emit `valueChange`.
SOURCE: `projects/operator/src/app/pricing/fixed-price-input.component.ts`
CALLS:
  - InlineNumberInputComponent — numeric input primitive.
CALLED_BY:
  - RentalPriceControlComponent

COMPONENT_NAME: DiscountPercentInputComponent
TYPE: Utility
PURPOSE: Discount-percentage entry.
RESPONSIBILITIES:
  - Render the percentage input and emit `valueChange`.
SOURCE: `projects/operator/src/app/pricing/discount-percent-input.component.ts`
CALLS:
  - InlineNumberInputComponent — numeric input primitive.
CALLED_BY:
  - RentalPriceControlComponent

COMPONENT_NAME: InlineNumberInputComponent
TYPE: Utility
PURPOSE: Bounded inline numeric input primitive.
RESPONSIBILITIES:
  - Clamp, format and emit the numeric value with an optional suffix.
SOURCE: `projects/operator/src/app/pricing/inline-number-input.component.ts`
CALLS:
  - MaxDecimalsDirective — rendered in the template
CALLED_BY:
  - DiscountPercentInputComponent
  - FixedPriceInputComponent

COMPONENT_NAME: RentalDetailComponent
TYPE: Gateway
PURPOSE: Operator rental detail screen and DI root for the detail flow.
RESPONSIBILITIES:
  - Load the rental, its transactions, damage reports and signature summary.
  - Redirect drafts to the wizard and awaiting-signature rentals to the agreement screen.
  - Toggle the inline return screen and open money dialogs.
  - Preselect an equipment item from the `selectUid` query parameter, or every active item with `selectAll`.
  - `returnFor=<customerId>` opens another point's rental via the return lookup: shows a "picked up at another point" banner and disables add equipment and price change (refused for another point's rental); cancel, damage report, agreement and signature work as usual; a full return navigates back to `/return`.
SOURCE: `projects/operator/src/app/rental-detail/rental-detail.component.ts`
CALLS:
  - RentalStore — `loadDetail()`, lifecycle signals, selection methods.
  - DamageReportStore — `search()`, pending-penalty flags.
  - RentalSignatureStore — `load()`.
  - RentalDetailRefreshFacade — `refreshAll()`, `refreshFinancials()`.
  - CustomerFinanceStore — balance.
  - RentalTransactionsStore — reserved amount.
  - TopUpDialogComponent — money movements.
  - WithdrawDialogComponent — money movements.
  - RentalCustomerPanelComponent — sections.
  - RentalReservedPanelComponent — sections.
  - RentalEquipmentSectionComponent (detail flow) — sections.
  - RentalCostSectionComponent — sections.
  - RentalActionButtonsComponent — sections.
  - ReturnEquipmentScreenComponent — sections.
  - RentalPeriodSectionComponent — sections.
  - RentalAgreementDownloadComponent — sections.
  - Router — status redirects and penalty deep links.
  - BatchRentalPropertyStore — provided for this component subtree
  - RentalCostCalculationStore — provided for this component subtree
  - CardStackComponent — rendered in the template
  - PageHeaderComponent — rendered in the template
  - MoneyPipe — rendered in the template
  - CurrentPointStore — `nameBySlug`
CALLED_BY:
  - OperatorRoutes

COMPONENT_NAME: RentalActionButtonsComponent
TYPE: Utility
PURPOSE: Primary lifecycle actions on an active or debt rental.
RESPONSIBILITIES:
  - Start the return flow, cancel the rental and open the damage-report sheet.
SOURCE: `projects/operator/src/app/rental-detail/rental-action-buttons.component.ts`
CALLS:
  - RentalStore — lifecycle signals, `cancelRental()`.
  - RentalDetailRefreshFacade — `refreshAll()`.
  - CancelRentalDialogComponent — cancellation confirmation.
  - ReportDamageSheetComponent — damage reporting.
  - NotificationService — outcome reporting.
  - RentalActionErrorNotifier — `notify`
CALLED_BY:
  - RentalDetailComponent

COMPONENT_NAME: RentalCostSectionComponent
TYPE: Utility
PURPOSE: Cost summary of an active rental with the change-price entry point.
RESPONSIBILITIES:
  - Render total cost, reserved amount, discount and written-off amount.
  - Open the change-price sheet and refresh afterwards.
SOURCE: `projects/operator/src/app/rental-detail/rental-cost-section.component.ts`
CALLS:
  - RentalCostCalculationStore — `totalCost()`, `isCalculating()`, `isFinal()`.
  - RentalStore — price mode, discount, written-off amount.
  - RentalTransactionsStore — reserved amount.
  - RentalDetailRefreshFacade — `refreshAll()`, `refreshFinancials()`.
  - ChangePriceSheetComponent — pricing change.
  - NotificationService — outcome reporting.
  - MoneyPipe — rendered in the template
  - RentalPriceModeBadgeComponent — rendered in the template
CALLED_BY:
  - RentalDetailComponent

COMPONENT_NAME: RentalEquipmentSectionComponent (detail flow)
TYPE: Utility
PURPOSE: Equipment list of an existing rental with return selection and the add-equipment entry point.
RESPONSIBILITIES:
  - Render active and returned units with per-unit cost breakdowns.
  - Drive the return selection (single, all, clear).
  - Open the add-equipment dialog.
SOURCE: `projects/operator/src/app/rental-detail/rental-equipment-section.component.ts`
CALLS:
  - RentalStore — selection methods and rental timing signals.
  - RentalCostCalculationStore — `breakdowns()`.
  - RentalDetailRefreshFacade — `refreshFinancials()`.
  - TimeStore — current time for elapsed display.
  - AddEquipmentDialogComponent — add equipment to an active rental.
  - EquipmentUnitCardComponent — unit rendering.
  - CardStackComponent — rendered in the template
  - CurrentPointStore — `nameBySlug`
  - EquipmentUnitViewModelMapper — `forRentalItem`
CALLED_BY:
  - RentalDetailComponent

COMPONENT_NAME: CancelRentalDialogComponent
TYPE: Utility
PURPOSE: Confirmation dialog for cancelling a rental.
RESPONSIBILITIES:
  - Close with `true` on confirmation.
SOURCE: `projects/operator/src/app/rental-detail/cancel-rental-dialog.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - RentalActionButtonsComponent
  - RentalAgreementComponent
  - RentalStep2Component

COMPONENT_NAME: ChangePriceSheetComponent
TYPE: Utility
PURPOSE: Bottom sheet for changing the price of an active rental.
RESPONSIBILITIES:
  - Quote the new price live and submit the change.
  - Refresh the rental when the backend reports a stale status or missing rental.
SOURCE: `projects/operator/src/app/rental-detail/change-price-sheet.component.ts`
CALLS:
  - RentalPricingStore — `setDraft()`, `estimate()`, `submit()`.
  - RentalDetailRefreshFacade — `refreshAll()` on stale state.
  - RentalPriceControlComponent — price mode UI.
  - NotificationService — outcome reporting.
  - ErrorMessageResolver — outcome reporting.
  - resolveGeneralErrors — outcome reporting.
  - MoneyPipe — rendered in the template
  - ApiErrorParser — `parse`
  - server-errors.util — `resolveGeneralErrors()`
CALLED_BY:
  - RentalCostSectionComponent

COMPONENT_NAME: ReportDamageSheetComponent
TYPE: Utility
PURPOSE: Bottom sheet for registering a damage report against selected equipment.
RESPONSIBILITIES:
  - Select up to five equipment items and capture condition, description and penalty.
  - Submit with an idempotency key and bind server validation errors.
SOURCE: `projects/operator/src/app/rental-detail/report-damage-sheet.component.ts`
CALLS:
  - DamageReportCreateStore — `register()`, `saving`.
  - applyServerErrors — bind backend validation errors.
  - clearServerErrors — bind backend validation errors.
  - NotificationService — outcome reporting.
  - ErrorMessageResolver — outcome reporting.
  - MaxDecimalsDirective — rendered in the template
  - BusinessCurrencyStore — `symbol`
  - ApiErrorParser — `parse`
  - suppressErrorNotification — `suppressErrorNotification()`
  - server-errors.util — `applyServerErrors()`, `clearServerErrors()`
CALLED_BY:
  - RentalActionButtonsComponent

COMPONENT_NAME: AddEquipmentDialogComponent
TYPE: Utility
PURPOSE: Dialog for adding equipment to an already active rental.
RESPONSIBILITIES:
  - Select available equipment and submit the addition.
  - Drop units the backend reports unavailable and refresh on a stale status.
SOURCE: `projects/operator/src/app/rental-detail/add-equipment-dialog/add-equipment-dialog.component.ts`
CALLS:
  - RentalStore — `addEquipmentToRental()`, expected return time.
  - RentalDetailRefreshFacade — `refreshAll()` on stale state.
  - RentalEquipmentSectionComponent (create flow) — equipment search and selection.
  - RentalActionErrorNotifier — `notify`
CALLED_BY:
  - RentalEquipmentSectionComponent (detail flow)

COMPONENT_NAME: ReturnEquipmentScreenComponent
TYPE: Gateway
PURPOSE: Inline return screen settling the selected equipment against a server-side quote.
RESPONSIBILITIES:
  - Estimate live, then create a quote and display the settlement (refund or charge).
  - Confirm the return against the quote and handle expired, missing, mismatched and consumed quotes.
  - Return at the working point (`X-Point-Slug` from `pointInterceptor`, never in the body); other failures (`rental.return.point_not_accepting`, `scope.not_established`, stale rental) go through `RentalActionErrorNotifier`, and stale ones refresh the detail and leave return mode.
  - Open top-up and withdraw dialogs when settlement requires money movement.
SOURCE: `projects/operator/src/app/rental-detail/return-equipment-screen/return-equipment-screen.component.ts`
CALLS:
  - ReturnEquipmentCostStore — `enterQuoteMode()`, `createQuote()`, `deleteQuote()`, settlement signals.
  - RentalStore — `returnEquipment()`, `confirmReturn()`, selection signals.
  - RentalDetailRefreshFacade — `refreshAll()` on stale state.
  - CustomerFinanceStore — balance.
  - TimeStore — current time.
  - TopUpDialogComponent — money movements.
  - WithdrawDialogComponent — money movements.
  - ReturnSettlementSummaryComponent — settlement rendering.
  - RentalCustomerPanelComponent — customer panel.
  - NotificationService — outcome reporting.
  - ErrorMessageResolver — outcome reporting.
  - RentalActionErrorNotifier — return failures.
  - CardStackComponent — rendered in the template
  - EquipmentUnitCardComponent — rendered in the template
  - PageHeaderComponent — rendered in the template
  - EquipmentUnitViewModelMapper — `forRentalItem`
  - ApiErrorParser — `parse`
CALLED_BY:
  - RentalDetailComponent

COMPONENT_NAME: ReturnSettlementSummaryComponent
TYPE: Utility
PURPOSE: Held-amount versus final-cost settlement summary.
RESPONSIBILITIES:
  - Render held amount, cost and the resulting refund or charge.
SOURCE: `projects/operator/src/app/rental-detail/return-equipment-screen/return-settlement-summary.component.ts`
CALLS:
  - MoneyPipe — rendered in the template
CALLED_BY:
  - ReturnEquipmentScreenComponent

COMPONENT_NAME: ReturnComponent
TYPE: Gateway
PURPOSE: Return entry point with two tabs — Home point and Other point — in a tab bar at the bottom of the page.
RESPONSIBILITIES:
  - Return entry point with two tabs — Home point and Other point — in a tab bar at the bottom of the page.
SOURCE: `projects/operator/src/app/return/return.component.ts`
CALLS:
  - HomeReturnTabComponent — rendered in the template
  - OtherPointReturnTabComponent — rendered in the template
  - SegmentedTabsComponent — rendered in the template
CALLED_BY:
  - OperatorRoutes

COMPONENT_NAME: OperatorCashComponent
TYPE: Gateway
PURPOSE: Operator Cash screen (`/cash`) - running shift of the working point with "Hand in cash" and "Close shift".
RESPONSIBILITIES:
  - Provide its own `RunningShiftStore`; without a working point (`OperatingScopeStore.notEstablished()` or no `CurrentPointStore.currentSlug()`) show the "No working point" guidance, send no request and render no button.
  - Otherwise load `RunningShiftStore.load(null)` and `CurrentPointStore.refreshCurrent()` in parallel; render the card (`running`), "No shift is running" (`none`), or an error with Retry (`failed`).
  - Collection availability uses `CurrentPointStore.current().status` and `shift.expectedCash`; "Hand in cash" navigates to `cash/collect`; "Close shift" navigates to `cash/close-shift`.
SOURCE: `projects/operator/src/app/cash/operator-cash.component.ts`
CALLS:
  - RunningShiftStore — `state`, `shift`, `load`
  - CurrentPointStore — `currentSlug`, `current`, `refreshCurrent`
  - OperatingScopeStore — `notEstablished`
  - PointMoneyActionAvailability — `collection`, `closeShift`
  - OperatorShiftCardComponent — rendered in the template
CALLED_BY:
  - OperatorRoutes

COMPONENT_NAME: OperatorShiftCardComponent
TYPE: Gateway
PURPOSE: Dumb mobile card of the running shift: caption, breakdown with prominent expected cash, action buttons.
RESPONSIBILITIES:
  - Render "Shift N · opened HH:mm", `ShiftBreakdownComponent` (prominent expected), "Hand in cash" per `collection` availability with the active-point hint, "Close shift" per `closeShift` availability; 48px buttons. Outputs `handIn`, `closeShiftRequested`.
SOURCE: `projects/operator/src/app/cash/operator-shift-card.component.ts`
CALLS:
  - ShiftBreakdownComponent — rendered in the template
  - pointShiftCaption — helper
CALLED_BY:
  - OperatorCashComponent

COMPONENT_NAME: OperatorShiftClosureComponent
TYPE: Gateway
PURPOSE: Operator full-screen close-shift page (`/cash/close-shift`).
RESPONSIBILITIES:
  - Provide its own `RunningShiftStore` and `ShiftClosureStore`; load the shift with a null slug. No working point / scope lost -> `/cash`; no running shift -> info "No shift is running" and `/cash`. Back arrow -> `/cash`, nothing sent.
  - Mobile `ShiftCountFormComponent` + primary "Close shift" -> `FinanceConfirmDialogComponent`; success puts a `SHIFT_CLOSURE` receipt into `FinanceReceiptStore` and replace-navigates to `cash/close-shift/done`. `SHIFT_NOT_RUNNING` -> warn "This shift is already closed" and `/cash`; `SCOPE` -> `/cash` without an extra toast; `VALIDATION` binds to the form; other errors notify and keep the form.
SOURCE: `projects/operator/src/app/cash/operator-shift-closure.component.ts`
CALLS:
  - ShiftClosureStore — `differenceText`, `setCounted`, `counted`, `submitting`, `shift`, `init`, …
  - RunningShiftStore — `state`, `shift`, `load`
  - ShiftCountFormComponent — rendered in the template and read with `viewChild()`
  - FinanceConfirmDialogComponent — opened as a dialog
  - FinanceReceiptStore — `set`
  - CurrentPointStore — `current`, `currentSlug`
  - OperatingScopeStore — `notEstablished`
  - PointMoneyErrorClassifier — `classifyClosure`
  - ErrorMessageResolver — `resolve`
  - NotificationService — `info`, `warn`, `error`
  - PageHeaderComponent — rendered in the template
  - BusinessCurrencyStore — `symbol`
CALLED_BY:
  - OperatorRoutes

COMPONENT_NAME: ShiftCountFormComponent
TYPE: Gateway
PURPOSE: Shared dumb form of the shift closure (admin dialog and operator page).
RESPONSIBILITIES:
  - Inputs `shift`, `pointName`, `layout` (`dialog` | `mobile`), `differenceText`; shows point name, expected cash, "Shift N · opened HH:mm" and ONE "Counted amount" control (`countedAmountValidators()`: required, >= 0, <= 2 decimals; decimal keypad; no "All" shortcut) with the live difference in a plain paragraph. Outputs `countedChange`, `submitted`; method `showServerErrors()`. No submit button (hosts render their own).
SOURCE: `projects/shared/src/shared/components/shift-count-form/shift-count-form.component.ts`
CALLS:
  - MaxDecimalsDirective — rendered in the template
  - countedAmountValidators — helper
  - applyServerErrors — helper
  - pointShiftCaption — helper
  - FixedMoneyPipe — rendered in the template
  - server-errors.util — `applyServerErrors()`
  - AmountValidators — `countedAmountValidators()`
CALLED_BY:
  - OperatorShiftClosureComponent
  - ShiftClosureDialogComponent

COMPONENT_NAME: ShiftClosureStore
TYPE: Store
PURPOSE: Host-scoped state and command of a shift closure (provided by the dialog / page, never root).
RESPONSIBILITIES:
  - State `shift`, entered value, `submitting`, `closure`; computed `counted` (valid only when >= 0 with at most two decimals), `difference` (`ShiftDifference.of`), `differenceText`. `execute()` keys the attempt on `{ shiftId, counted }` via `IdempotentAttempt` and calls `PointFinanceService.closeShift(write, pointSlug)`.
SOURCE: `projects/shared/src/core/state/shift-closure.store.ts`
CALLS:
  - PointFinanceService — `closeShift`
  - IdempotentAttempt — instantiated
  - ShiftDifference — `of`
  - BusinessCurrencyStore — `symbol`
  - makeMoney — `makeMoney()`
CALLED_BY:
  - OperatorShiftClosureComponent
  - ShiftClosureDialogComponent

COMPONENT_NAME: ShiftDifference
TYPE: Utility
PURPOSE: Pure rule: counted minus expected in integer cents, classified as `SURPLUS`, `SHORTAGE` or `MATCHES`.
RESPONSIBILITIES:
  - `ShiftDifference.of(counted, expected)` -> `{ kind, amount }` (signed amount). Presentation helpers (`describeShiftDifference`, `buildShiftClosureRows`, `buildShiftClosureConfirm`) live in `shift-closure-presentation.ts`.
SOURCE: `projects/shared/src/shared/utils/shift-difference.ts`, `shift-closure-presentation.ts`
CALLS:
  - makeMoney — `makeMoney()`
  - formatFixedMoney — helper
CALLED_BY:
  - `shift-closure-presentation.ts`
  - ShiftClosureStore

COMPONENT_NAME: OperatorCashCollectionComponent
TYPE: Gateway
PURPOSE: Operator full-screen "Hand in cash" form (`/cash/collect`) - collects the running shift's cash into the bank.
RESPONSIBILITIES:
  - Provide its own `RunningShiftStore` and `OperatorCollectionStore`; load the shift with a null slug and refresh the point status. Entry guard: scope lost, no running shift or `current().status !== 'ACTIVE'` sends the operator back to `/cash` (with the existing localized copy where applicable).
  - Open `FinanceConfirmDialogComponent` (amount, from "{point} · Cash drawer", to "Bank account", remaining, cannot-be-cancelled note); on success put a `COLLECTION` receipt into `FinanceReceiptStore` and replace-navigate to `cash/collect/done`.
  - Refusals via `PointMoneyErrorClassifier`: insufficient cash rebinds the available amount and shows the error under the amount; inactive / permanently closed / scope return to `/cash`; validation binds to the form; other errors notify and keep the form.
SOURCE: `projects/operator/src/app/cash/operator-cash-collection.component.ts`, `operator-collection-confirm.ts`
CALLS:
  - OperatorCollectionFormComponent — rendered in the template and read with `viewChild()`
  - OperatorCollectionStore — `ready`, `available`, `amountError`, `submitting`, `setAmount`, `remaining`, …
  - RunningShiftStore — `state`, `load`, `shift`
  - CurrentPointStore — `currentSlug`, `refreshCurrent`, `current`
  - FinanceConfirmDialogComponent — opened as a dialog
  - FinanceReceiptStore — `set`
  - PointMoneyErrorClassifier — `classify`
  - ErrorMessageResolver — `resolve`
  - NotificationService — `info`, `error`
  - PageHeaderComponent — rendered in the template
  - OperatingScopeStore — `notEstablished`
  - BusinessCurrencyStore — `symbol`
  - makeMoney — `makeMoney()`
CALLED_BY:
  - OperatorRoutes

COMPONENT_NAME: OperatorCollectionFormComponent
TYPE: Gateway
PURPOSE: Dumb amount form of the operator hand-in screen.
RESPONSIBILITIES:
  - Cash drawer available amount, destination "Bank account", large decimal amount input (`moneyAmountValidators(available)`, two decimals), "All", the remaining text (plain paragraph, not a `mat-hint`), primary button with the live caption. Re-binds the max validator when `available` changes and shows the store's server error under the amount. Outputs `amountChange`, `submitted`; method `showServerErrors()`.
SOURCE: `projects/operator/src/app/cash/operator-collection-form.component.ts`
CALLS:
  - MaxDecimalsDirective — rendered in the template
  - moneyAmountValidators — helper
  - applyServerErrors — helper
  - FixedMoneyPipe — rendered in the template
  - server-errors.util — `applyServerErrors()`
  - AmountValidators — `moneyAmountValidators()`
CALLED_BY:
  - OperatorCashCollectionComponent

COMPONENT_NAME: OperatorCollectionStore
TYPE: Store
PURPOSE: Page-scoped state and command of the operator cash collection.
RESPONSIBILITIES:
  - State `available`, `ready`, `submitting`, `amountError`; computed `handIn` and `remaining`. `refuse()` rebinds `available` to the backend-reported cash position. `execute(amount)` uses `IdempotentAttempt` and `PointFinanceService.recordCollection(write, null)`.
SOURCE: `projects/operator/src/app/cash/operator-collection.store.ts`
CALLS:
  - PointFinanceService — `recordCollection`
  - IdempotentAttempt — instantiated
  - PointFinanceMapper — `sum`
  - makeMoney — `makeMoney()`
CALLED_BY:
  - OperatorCashCollectionComponent

COMPONENT_NAME: OperatorFinanceReceiptComponent
TYPE: Gateway
PURPOSE: Operator success/receipt screen (`/cash/collect/done`), discriminated by receipt kind (`/cash/collect/done` and `/cash/close-shift/done`).
RESPONSIBILITIES:
  - Take the receipt once from `FinanceReceiptStore.take()`; COLLECTION shows "Cash handed in", amount, Cash drawer, Bank account, recorded time and the remaining cash in the drawer. "Done" replace-navigates to `/cash`. The route is protected by `financeReceiptGuard` (no receipt -> `/cash`).
  - SHIFT_CLOSURE shows "Shift N closed", point, expected cash, counted amount, difference ("Surplus +X" / "Shortage −X" / "Matches") and the closing time; `FinanceReceiptView.amount` is null for closures (no large amount line).
SOURCE: `projects/operator/src/app/cash/operator-finance-receipt.component.ts`, `finance-receipt.view.ts`, `finance-receipt.guard.ts`
CALLS:
  - FinanceReceiptStore — `title`, `amount`, `rows`, `take`
  - FixedMoneyPipe — rendered in the template
  - BusinessCurrencyStore — `symbol`
CALLED_BY:
  - OperatorRoutes

COMPONENT_NAME: FinanceReceiptStore
TYPE: Store
PURPOSE: Transient, memory-only holder of the last finance receipt (root-provided); never persisted, never in the URL.
RESPONSIBILITIES:
  - `set(receipt)`, `take()` (returns and clears), `has()`, `clear()`; `FinanceReceipt` is a discriminated union (`COLLECTION`, `SHIFT_CLOSURE`). Cleared on point switch by `PointSwitchRefreshService`.
SOURCE: `projects/shared/src/core/state/finance-receipt.store.ts`, `projects/shared/src/core/models/finance-receipt.model.ts`
CALLS:
  - NONE
CALLED_BY:
  - financeReceiptGuard
  - OperatorCashCollectionComponent
  - OperatorFinanceReceiptComponent
  - OperatorShiftClosureComponent
  - PointSwitchRefreshService

COMPONENT_NAME: PointSwitchRefreshService
TYPE: Service
PURPOSE: Refreshes the operator outlet after a working-point switch.
RESPONSIBILITIES:
  - On a single rental URL navigate to `/rentals`; on `cash/<sub-route>` (`collect`, `collect/done`, `close-shift`, `close-shift/done`) clear `FinanceReceiptStore` and navigate to `/cash`; otherwise bump the outlet epoch.
SOURCE: `projects/operator/src/app/core/point-switch-refresh.service.ts`
CALLS:
  - FinanceReceiptStore — `clear`
  - Router — helper
CALLED_BY:
  - OperatorLayoutComponent

COMPONENT_NAME: HomeReturnTabComponent
TYPE: Gateway
PURPOSE: Home-point return — scan a unit and open its rental detail.
RESPONSIBILITIES:
  - Open the scan dialog on tap (no auto-open), look the UID up and navigate to the rental with the unit preselected.
SOURCE: `projects/operator/src/app/return/home-return-tab.component.ts`
CALLS:
  - RentalLookupStore — `lookup()`, `foundRentalId()`, `notFound()`.
  - QrScanDialogComponent — camera scan.
  - Router — navigate to the rental detail with `selectUid`.
  - CurrentPointStore — `currentSlug`
CALLED_BY:
  - ReturnComponent

COMPONENT_NAME: OtherPointReturnTabComponent
TYPE: Gateway
PURPOSE: Return lookup across points by customer phone or scanned unit.
RESPONSIBILITIES:
  - Customer search (`CustomerSearchInputComponent`, `allowCreate=false`) and QR scan → `ReturnableRentalLookupStore.lookup()`.
  - A single result opens `/rentals/:id` immediately (scanned unit or all active items preselected; `returnFor` added for another point's rental); several results are listed as cards.
SOURCE: `projects/operator/src/app/return/other-point-return-tab.component.ts`
CALLS:
  - ReturnableRentalLookupStore — `loading`, `outcome`, `results`, `lookup`, `scannedUid`
  - CurrentPointStore — `nameBySlug`
  - QrScanDialogComponent — opened as a dialog
  - Router — helper
  - CustomerSearchInputComponent — rendered in the template
  - ReturnableRentalCardComponent — rendered in the template
CALLED_BY:
  - ReturnComponent

COMPONENT_NAME: ReturnableRentalCardComponent
TYPE: Utility
PURPOSE: One lookup result — rental number, expected return, items out, and an amber "picked up at another point" notice naming the pick-up point.
RESPONSIBILITIES:
  - One lookup result — rental number, expected return, items out, and an amber "picked up at another point" notice naming the pick-up point.
SOURCE: `projects/operator/src/app/return/returnable-rental-card.component.ts`
CALLS:
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - OtherPointReturnTabComponent

COMPONENT_NAME: RentalAgreementComponent
TYPE: Gateway
PURPOSE: Agreement review and signature capture, the de-facto final step of rental creation.
RESPONSIBILITIES:
  - Load the rental and its rendered agreement.
  - Capture the signature and submit it with the rental version.
  - Cancel signing or the rental, and clear the pad on an invalid-signature error.
SOURCE: `projects/operator/src/app/rental-agreement/rental-agreement.component.ts`
CALLS:
  - RentalStore — `loadDetail()`, `cancelSigning()`, `cancelRental()`, pricing and version signals.
  - AgreementSigningStore — `loadRentalAgreement()`, `sign()`.
  - SignaturePadComponent — signature capture.
  - CancelRentalDialogComponent — cancellation confirmation.
  - NotificationService — outcome reporting.
  - Router — post-signing navigation.
  - Location — post-signing navigation.
  - BatchRentalPropertyStore — provided for this component subtree
  - CustomerFinanceStore — provided for this component subtree
  - DurationPipe — rendered in the template
  - MoneyPipe — rendered in the template
  - PageHeaderComponent — rendered in the template
  - RentalActionErrorNotifier — `notify`
  - ApiErrorParser — `parse`
CALLED_BY:
  - OperatorRoutes

COMPONENT_NAME: financeReceiptGuard
TYPE: Utility
PURPOSE: Route guard of the cash receipt screens in operator.
RESPONSIBILITIES:
  - Allow the route only when `FinanceReceiptStore` holds a receipt, otherwise redirect to `/cash`.
SOURCE: `projects/operator/src/app/cash/finance-receipt.guard.ts`
CALLS:
  - Router — navigation.
  - FinanceReceiptStore — `has`
CALLED_BY:
  - OperatorRoutes

### Platform feature components

COMPONENT_NAME: CatalogTransfersFilterComponent
TYPE: Utility
PURPOSE: Filter bar of the catalogue transfer history.
RESPONSIBILITIES:
  - Emit partial filter changes and a reset.
SOURCE: `projects/platform/src/app/catalog-transfers/catalog-transfers-filter.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - CatalogTransfersListComponent

COMPONENT_NAME: CatalogTransfersListComponent
TYPE: Gateway
PURPOSE: Page `/catalog-transfers`: history of catalogue imports and exports of all clients.
RESPONSIBILITIES:
  - Load, filter and page the history.
  - Localize action, outcome, counts and refusal reason.
  - Open the purge dialog and reload after it.
SOURCE: `projects/platform/src/app/catalog-transfers/catalog-transfers-list.component.ts`
CALLS:
  - CatalogTransfersStore — `load`, `setPage`
  - CatalogTransfersFilterComponent — rendered in the template
  - PaginatorComponent — rendered in the template
  - ErrorMessageResolver — `resolveCode`
  - CatalogTransfersPurgeDialogComponent — opened as a dialog
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - PlatformRoutes

COMPONENT_NAME: CatalogTransfersPurgeDialogComponent
TYPE: Utility
PURPOSE: Dialog that permanently removes transfer records older than a date.
RESPONSIBILITIES:
  - Require a date and an explicit confirmation.
  - Call `purge()` on the store passed in the dialog data.
SOURCE: `projects/platform/src/app/catalog-transfers/catalog-transfers-purge-dialog.component.ts`
CALLS:
  - NotificationService — `success`, `error`
  - ErrorMessageResolver — `resolve`
  - ApiErrorParser — `parse`
  - CatalogTransfersStore — store instance passed in the dialog data
CALLED_BY:
  - CatalogTransfersListComponent

COMPONENT_NAME: ClientChangeHistoryComponent
TYPE: Utility
PURPOSE: Paged change history of a client.
RESPONSIBILITIES:
  - Reload when the slug or the client `version` changes.
SOURCE: `projects/platform/src/app/clients/client-change-history.component.ts`
CALLS:
  - ClientChangeHistoryStore — `load`, `setPage`
  - ValueChangePipe — rendered in the template
  - PaginatorComponent — rendered in the template
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - ClientDetailsComponent

COMPONENT_NAME: ClientDetailsComponent
TYPE: Gateway
PURPOSE: Page `/clients/:slug`: client details in tabs selected by the URL fragment.
RESPONSIBILITIES:
  - Load the client and host the overview, points, limits, figures, notifications, rebuilds, exports and history panels.
  - Open the edit and status dialogs.
  - Send a password link.
SOURCE: `projects/platform/src/app/clients/client-details.component.ts`
CALLS:
  - Router — navigation.
  - PageHeaderComponent — rendered in the template
  - SegmentedTabsComponent — rendered in the template
  - ClientOverviewComponent — rendered in the template
  - ClientPointsComponent — rendered in the template
  - ClientStatusBadgeComponent — rendered in the template
  - ClientChangeHistoryComponent — rendered in the template
  - ClientFiguresComponent — rendered in the template
  - ClientLimitsComponent — rendered in the template
  - ClientNotificationsComponent — rendered in the template
  - ClientRebuildsComponent — rendered in the template
  - ClientExportsPanelComponent — rendered in the template
  - ClientRegistryStore — `client`, `sendTemporaryPassword`, `loadClient`
  - GeoLocationLookupStore — `ensure`
  - ErrorMessageResolver — `resolve`
  - NotificationService — `success`
  - ClientFormDialogComponent — opened as a dialog
  - ClientStatusDialogComponent — opened as a dialog
  - ApiErrorParser — `parse`
  - suppressErrorNotification — `suppressErrorNotification()`
CALLED_BY:
  - PlatformRoutes

COMPONENT_NAME: ClientFiguresTableComponent
TYPE: Utility
PURPOSE: Table of a client's figures by currency.
RESPONSIBILITIES:
  - Render the amounts.
SOURCE: `projects/platform/src/app/clients/client-figures-table.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - ClientFiguresComponent

COMPONENT_NAME: ClientFiguresComponent
TYPE: Utility
PURPOSE: Reporting figures of one client for a chosen period.
RESPONSIBILITIES:
  - Validate the period and load figures for that client only.
  - Bind server errors to the period form.
SOURCE: `projects/platform/src/app/clients/client-figures.component.ts`
CALLS:
  - ClientFiguresStore — `error`, `load`
  - ClientFiguresTableComponent — rendered in the template
  - ErrorMessageResolver — `resolve`
  - server-errors.util — `applyServerErrors()`, `clearServerErrors()`
CALLED_BY:
  - ClientDetailsComponent

COMPONENT_NAME: ClientFormDialogComponent
TYPE: Utility
PURPOSE: Dialog that edits the details of a client.
RESPONSIBILITIES:
  - Update through the registry store.
  - Offer a reload when the client was changed meanwhile.
  - Bind server validation errors.
SOURCE: `projects/platform/src/app/clients/client-form-dialog.component.ts`
CALLS:
  - CancelButtonComponent — rendered in the template
  - GeoLocationFieldsComponent — rendered in the template
  - ClientRegistryStore — `saving`, `update`, `loadClient`
  - GeoLocationLookupStore — `ensure`, `byId`
  - NotificationService — `success`, `error`
  - ApiErrorParser — `parse`
  - suppressErrorNotification — `suppressErrorNotification()`
  - server-errors.util — `clearServerErrors()`
CALLED_BY:
  - ClientDetailsComponent

COMPONENT_NAME: ClientLimitDialogComponent
TYPE: Utility
PURPOSE: Dialog that sets or resets one subscription limit.
RESPONSIBILITIES:
  - Send the value or the reset with an optional reason.
  - Bind server errors to the form.
SOURCE: `projects/platform/src/app/clients/client-limit-dialog.component.ts`
CALLS:
  - ClientLimitsStore — `reset`, `set`
  - NotificationService — `success`, `error`
  - ErrorMessageResolver — `resolve`
  - ApiErrorParser — `parse`
  - server-errors.util — `applyServerErrors()`
CALLED_BY:
  - ClientLimitsComponent

COMPONENT_NAME: ClientLimitHistoryComponent
TYPE: Utility
PURPOSE: Paged history of limit changes of a client.
RESPONSIBILITIES:
  - Reload when the slug or `version` changes.
SOURCE: `projects/platform/src/app/clients/client-limit-history.component.ts`
CALLS:
  - ClientLimitHistoryStore — `load`, `setPage`
  - ValueChangePipe — rendered in the template
  - PaginatorComponent — rendered in the template
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - ClientLimitsComponent

COMPONENT_NAME: ClientLimitsComponent
TYPE: Utility
PURPOSE: Subscription limits of a client with their usage.
RESPONSIBILITIES:
  - Load the limits.
  - Open the limit dialog.
  - Host the usage recount and the limit history.
SOURCE: `projects/platform/src/app/clients/client-limits.component.ts`
CALLS:
  - ClientLimitsStore — `load`
  - ClientLimitHistoryComponent — rendered in the template
  - ClientUsageRecountComponent — rendered in the template
  - ClientLimitDialogComponent — opened as a dialog
CALLED_BY:
  - ClientDetailsComponent

COMPONENT_NAME: ClientNotificationsComponent
TYPE: Utility
PURPOSE: Paged list of notifications sent to a client.
RESPONSIBILITIES:
  - Localize kind, delivery status and failure code.
SOURCE: `projects/platform/src/app/clients/client-notifications.component.ts`
CALLS:
  - ClientNotificationsStore — `load`, `setPage`
  - PaginatorComponent — rendered in the template
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - ClientDetailsComponent

COMPONENT_NAME: ClientOverviewComponent
TYPE: Utility
PURPOSE: Main details of a client with its actions.
RESPONSIBILITIES:
  - Emit `edit`, `sendTemporaryPassword` and `transition`.
SOURCE: `projects/platform/src/app/clients/client-overview.component.ts`
CALLS:
  - ClientStatusActionsComponent — rendered in the template
  - GeoLocationLookupStore — injected dependency
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - ClientDetailsComponent

COMPONENT_NAME: ClientPointsComponent
TYPE: Gateway
PURPOSE: Rental points of a client, as page `/clients/:slug/points` or embedded in the details page.
RESPONSIBILITIES:
  - Filter by status and page the list.
SOURCE: `projects/platform/src/app/clients/client-points.component.ts`
CALLS:
  - Router — navigation.
  - ClientPointsStore — `load`, `setStatus`, `setPage`
  - PaginatorComponent — rendered in the template
  - PageHeaderComponent — rendered in the template
  - GeoLocationLookupStore — injected dependency
CALLED_BY:
  - ClientDetailsComponent
  - PlatformRoutes

COMPONENT_NAME: ClientRebuildsComponent
TYPE: Utility
PURPOSE: Reporting data rebuilds of a client.
RESPONSIBILITIES:
  - List rebuilds and open one.
  - Confirm and start a rebuild, reporting an already running one as a warning.
SOURCE: `projects/platform/src/app/clients/client-rebuilds.component.ts`
CALLS:
  - Router — navigation.
  - ClientRebuildsStore — `load`, `setPage`, `start`, `pageSize`, `reload`
  - PaginatorComponent — rendered in the template
  - RebuildStatusBadgeComponent — rendered in the template
  - RebuildResultComponent — rendered in the template
  - NotificationService — `success`, `warn`, `error`
  - ErrorMessageResolver — `resolve`
  - ConfirmDialogComponent — opened as a dialog
  - ApiErrorParser — `parse`
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - ClientDetailsComponent

COMPONENT_NAME: ClientStatusActionsComponent
TYPE: Utility
PURPOSE: Buttons for the status transitions a client allows.
RESPONSIBILITIES:
  - Emit `transition`.
SOURCE: `projects/platform/src/app/clients/client-status-actions.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - ClientOverviewComponent

COMPONENT_NAME: ClientStatusDialogComponent
TYPE: Utility
PURPOSE: Dialog that confirms a client status change.
RESPONSIBILITIES:
  - Send the transition through the registry store.
  - Reload the client on a version conflict.
SOURCE: `projects/platform/src/app/clients/client-status-dialog.component.ts`
CALLS:
  - ClientRegistryStore — `changeStatus`, `loadClient`
  - NotificationService — `success`, `error`
  - ErrorMessageResolver — `resolve`
  - ApiErrorParser — `parse`
  - server-errors.util — `applyServerErrors()`
CALLED_BY:
  - ClientDetailsComponent

COMPONENT_NAME: ClientUsageRecountComponent
TYPE: Utility
PURPOSE: Starts and follows a usage recount of one client.
RESPONSIBILITIES:
  - Start the recount and poll its details.
  - Emit `refresh` when the limits must be reloaded.
SOURCE: `projects/platform/src/app/clients/client-usage-recount.component.ts`
CALLS:
  - UsageRecountsStore — `start`
  - UsageRecountDetailsStore — `recount`, `running`, `load`
  - RecountStatusBadgeComponent — rendered in the template
  - NotificationService — `success`, `error`
  - ErrorMessageResolver — `resolve`
  - ApiErrorParser — `parse`
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - ClientLimitsComponent

COMPONENT_NAME: ClientsListComponent
TYPE: Gateway
PURPOSE: Page `/clients`: searchable client registry.
RESPONSIBILITIES:
  - Search by text, filter by status and page.
  - Link to the registration page.
SOURCE: `projects/platform/src/app/clients/clients-list.component.ts`
CALLS:
  - Router — navigation.
  - PaginatorComponent — rendered in the template
  - ClientStatusBadgeComponent — rendered in the template
  - ClientRegistryStore — `query`, `reload`, `setText`, `listError`, `setStatus`, `setPage`
  - ErrorMessageResolver — `resolve`
  - ApiErrorParser — `parse`
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - PlatformRoutes

COMPONENT_NAME: RebuildComparisonComponent
TYPE: Utility
PURPOSE: Per-table comparison of a reporting rebuild.
RESPONSIBILITIES:
  - Mark tables whose figures changed.
SOURCE: `projects/platform/src/app/clients/rebuild-comparison.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - RebuildDetailsComponent

COMPONENT_NAME: RebuildDetailsComponent
TYPE: Gateway
PURPOSE: Page `/clients/:slug/rebuilds/:rebuildId`: one reporting rebuild.
RESPONSIBILITIES:
  - Load the rebuild and show its result and comparison.
SOURCE: `projects/platform/src/app/clients/rebuild-details.component.ts`
CALLS:
  - Router — navigation.
  - AnalyticsRebuildDetailsStore — `rebuild`, `load`
  - PageHeaderComponent — rendered in the template
  - RebuildStatusBadgeComponent — rendered in the template
  - RebuildResultComponent — rendered in the template
  - RebuildComparisonComponent — rendered in the template
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - PlatformRoutes

COMPONENT_NAME: RebuildResultComponent
TYPE: Utility
PURPOSE: Text result of a rebuild: differences found or none.
RESPONSIBILITIES:
  - Render the difference count.
SOURCE: `projects/platform/src/app/clients/rebuild-result.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - ClientRebuildsComponent
  - RebuildDetailsComponent

COMPONENT_NAME: RebuildStatusBadgeComponent
TYPE: Utility
PURPOSE: Status badge of a reporting rebuild.
RESPONSIBILITIES:
  - Map the status to label and style.
SOURCE: `projects/platform/src/app/clients/rebuild-status-badge.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - ClientRebuildsComponent
  - RebuildDetailsComponent

COMPONENT_NAME: RestoreDialogErrors
TYPE: Service
PURPOSE: Shared success and error reporting of the restore dialogs.
RESPONSIBILITIES:
  - Bind field errors to the form and toast the rest.
SOURCE: `projects/platform/src/app/clients/restore/restore-dialog-errors.ts`
CALLS:
  - NotificationService — `success`, `error`
  - ErrorMessageResolver — `resolve`
  - ApiErrorParser — `parse`
  - server-errors.util — `applyServerErrors()`
CALLED_BY:
  - RestoreFinishDialogComponent
  - RestoreStartDialogComponent
  - RestoreStepDialogComponent

COMPONENT_NAME: RestoreFinishDialogComponent
TYPE: Utility
PURPOSE: Dialog that finishes a restore run with an outcome and note.
RESPONSIBILITIES:
  - Call `finish()` on the store passed in the dialog data.
SOURCE: `projects/platform/src/app/clients/restore/restore-finish-dialog.component.ts`
CALLS:
  - RestoreDialogErrors — `success`, `handle`
  - ClientRestoreRunsStore — store instance passed in the dialog data
CALLED_BY:
  - RestoreRunbookComponent

COMPONENT_NAME: RestoreRunStatusBadgeComponent
TYPE: Utility
PURPOSE: Status badge of a restore run.
RESPONSIBILITIES:
  - Map the status to label and style.
SOURCE: `projects/platform/src/app/clients/restore/restore-run-status-badge.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - RestoreRunbookComponent

COMPONENT_NAME: RestoreRunStepsComponent
TYPE: Utility
PURPOSE: Step list of a restore run with console commands to copy.
RESPONSIBILITIES:
  - Emit `complete` for a step and `copied` after copying a command.
SOURCE: `projects/platform/src/app/clients/restore/restore-run-steps.component.ts`
CALLS:
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - RestoreRunbookComponent

COMPONENT_NAME: RestoreRunbookComponent
TYPE: Gateway
PURPOSE: Page `/clients/:slug/restore`: guided restore of a client's data.
RESPONSIBILITIES:
  - Load current and past runs.
  - Open the start, step and finish dialogs.
SOURCE: `projects/platform/src/app/clients/restore/restore-runbook.component.ts`
CALLS:
  - Router — navigation.
  - PageHeaderComponent — rendered in the template
  - RestoreRunStatusBadgeComponent — rendered in the template
  - RestoreRunStepsComponent — rendered in the template
  - ClientRestoreRunsStore — `load`
  - NotificationService — `success`
  - RestoreStartDialogComponent — opened as a dialog
  - RestoreStepDialogComponent — opened as a dialog
  - RestoreFinishDialogComponent — opened as a dialog
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - PlatformRoutes

COMPONENT_NAME: RestoreStartDialogComponent
TYPE: Utility
PURPOSE: Dialog that starts a restore run.
RESPONSIBILITIES:
  - Collect backup name, backup time and incident reference.
  - Call `start()` on the store passed in the dialog data.
SOURCE: `projects/platform/src/app/clients/restore/restore-start-dialog.component.ts`
CALLS:
  - RestoreDialogErrors — `success`, `handle`
  - ClientRestoreRunsStore — store instance passed in the dialog data
CALLED_BY:
  - RestoreRunbookComponent

COMPONENT_NAME: RestoreStepDialogComponent
TYPE: Utility
PURPOSE: Dialog that marks a restore step as done.
RESPONSIBILITIES:
  - Collect a note and command output.
  - Call `completeStep()` on the store passed in the dialog data.
SOURCE: `projects/platform/src/app/clients/restore/restore-step-dialog.component.ts`
CALLS:
  - RestoreDialogErrors — `success`, `handle`
  - ClientRestoreRunsStore — store instance passed in the dialog data
CALLED_BY:
  - RestoreRunbookComponent

COMPONENT_NAME: LinkInvalidComponent
TYPE: Gateway
PURPOSE: Public page `/link-invalid` shown for an unusable link.
RESPONSIBILITIES:
  - Render the explanation.
SOURCE: `projects/platform/src/app/link/link-invalid.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - PlatformRoutes

COMPONENT_NAME: PasswordLinkComponent
TYPE: Gateway
PURPOSE: Public page `/password`: set a password from an emailed link.
RESPONSIBILITIES:
  - Read the link token and redirect to `/link-invalid` when it is missing.
  - Set the password and bind server errors.
SOURCE: `projects/platform/src/app/link/password-link.component.ts`
CALLS:
  - Router — navigation.
  - PasswordLinkStore — `saving`, `setPassword`
  - NotificationService — `error`
  - ErrorMessageResolver — `resolve`
  - ApiErrorParser — `parse`
  - server-errors.util — `applyServerErrors()`, `clearServerErrors()`
CALLED_BY:
  - PlatformRoutes

COMPONENT_NAME: TemporaryPasswordComponent
TYPE: Gateway
PURPOSE: Public page `/temporary-password`: ask for a new temporary password from an emailed link.
RESPONSIBILITIES:
  - Take the token from the URL fragment, remove it from the address and keep it in memory.
  - Show the state of the link and request a new password after a confirmation.
SOURCE: `projects/platform/src/app/temporary-password/temporary-password.component.ts`
CALLS:
  - Router — navigation.
  - TemporaryPasswordStore — `check`, `request`, `requesting`
  - ErrorMessageResolver — `resolve`
  - ApiErrorParser — `parse`
CALLED_BY:
  - PlatformRoutes

COMPONENT_NAME: ManagerCreateDialogComponent
TYPE: Utility
PURPOSE: Dialog that creates a platform manager.
RESPONSIBILITIES:
  - Create the account and show its one-time temporary password.
  - Bind server validation errors.
SOURCE: `projects/platform/src/app/managers/manager-create-dialog.component.ts`
CALLS:
  - CancelButtonComponent — rendered in the template
  - AccountPhoneFieldComponent — rendered in the template
  - PlatformManagerStore — `saving`, `create`
  - NotificationService — `success`, `error`
  - ErrorMessageResolver — `resolve`
  - TemporaryPasswordDialogComponent — opened as a dialog
  - ApiErrorParser — `parse`
  - suppressErrorNotification — `suppressErrorNotification()`
  - server-errors.util — `applyServerErrors()`, `clearServerErrors()`
CALLED_BY:
  - ManagersListComponent

COMPONENT_NAME: ManagersListComponent
TYPE: Gateway
PURPOSE: Page `/managers`: platform managers.
RESPONSIBILITIES:
  - Load the list.
  - Create a manager.
  - Confirm and deactivate one, never the own account.
SOURCE: `projects/platform/src/app/managers/managers-list.component.ts`
CALLS:
  - PlatformManagerStore — `load`, `deactivate`
  - AuthService — `uid`
  - NotificationService — `error`
  - ErrorMessageResolver — `resolve`
  - ManagerCreateDialogComponent — opened as a dialog
  - ConfirmDialogComponent — opened as a dialog
  - ApiErrorParser — `parse`
  - suppressErrorNotification — `suppressErrorNotification()`
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - PlatformRoutes

COMPONENT_NAME: RecountDetailsComponent
TYPE: Gateway
PURPOSE: Page `/recounts/:recountId`: outcome of one usage recount.
RESPONSIBILITIES:
  - Load the recount and localize every client's outcome.
SOURCE: `projects/platform/src/app/recounts/recount-details.component.ts`
CALLS:
  - Router — navigation.
  - UsageRecountDetailsStore — `load`
  - ValueChangePipe — rendered in the template
  - PageHeaderComponent — rendered in the template
  - RecountStatusBadgeComponent — rendered in the template
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - PlatformRoutes

COMPONENT_NAME: RecountStatusBadgeComponent
TYPE: Utility
PURPOSE: Status badge of a usage recount.
RESPONSIBILITIES:
  - Map the status to label and style.
SOURCE: `projects/platform/src/app/recounts/recount-status-badge.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - ClientUsageRecountComponent
  - RecountDetailsComponent
  - RecountsListComponent

COMPONENT_NAME: RecountsListComponent
TYPE: Gateway
PURPOSE: Page `/recounts`: usage recount history.
RESPONSIBILITIES:
  - Load and page the list.
  - Open one recount.
SOURCE: `projects/platform/src/app/recounts/recounts-list.component.ts`
CALLS:
  - Router — navigation.
  - UsageRecountsStore — `load`, `setPage`
  - PaginatorComponent — rendered in the template
  - RecountStatusBadgeComponent — rendered in the template
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - PlatformRoutes

COMPONENT_NAME: ClientRegistrationComponent
TYPE: Gateway
PURPOSE: Public page `/client/registration`: a business signs itself up.
RESPONSIBILITIES:
  - Provide the public registration and geography calls to the shared form.
  - Show the result with a link to the admin sign-in.
SOURCE: `projects/platform/src/app/registration/client-registration.component.ts`
CALLS:
  - RegistrationFormComponent — rendered in the template
  - RegistrationSuccessComponent — rendered in the template
  - BusinessRegistrationStore — `result`
  - PublicBusinessRegistrationApi — provided for this component subtree
  - PublicGeoService — provided for this component subtree
CALLED_BY:
  - PlatformRoutes

COMPONENT_NAME: ClientRegisterComponent
TYPE: Gateway
PURPOSE: Page `/clients/registration`: a platform manager registers a business with the same form.
RESPONSIBILITIES:
  - Provide the platform registration calls to the shared form.
  - Show the result with a link to the new client.
SOURCE: `projects/platform/src/app/clients/client-register.component.ts`
CALLS:
  - PageHeaderComponent — rendered in the template
  - RegistrationFormComponent — rendered in the template
  - RegistrationSuccessComponent — rendered in the template
  - BusinessRegistrationStore — `result`
  - PlatformBusinessRegistrationApi — provided for this component subtree
CALLED_BY:
  - PlatformRoutes

COMPONENT_NAME: RegistrationFormComponent
TYPE: Utility
PURPOSE: The one business registration form, used by both registration pages.
RESPONSIBILITIES:
  - Suggest a slug from the name and check its availability.
  - Save the location, then register the business.
  - Bind server validation errors.
SOURCE: `projects/platform/src/app/registration/registration-form.component.ts`
CALLS:
  - RegistrationGeoSectionComponent — rendered in the template
  - RegistrationAccountSectionComponent — rendered in the template
  - BusinessRegistrationStore — `slugCheck`, `checking`, `saving`, `suggestSlug`, `clearSlugCheck`, `checkSlug`, `register`
  - GeoService — `saveLocation`
  - NotificationService — `error`
  - ApiErrorParser — `parse`
  - suppressErrorNotification — `suppressErrorNotification()`
  - server-errors.util — `clearServerErrors()`
CALLED_BY:
  - ClientRegistrationComponent
  - ClientRegisterComponent

COMPONENT_NAME: RegistrationAccountSectionComponent
TYPE: Utility
PURPOSE: Administrator account section of the registration form.
RESPONSIBILITIES:
  - Render the account fields; `onBehalf` selects the hint for a platform manager.
SOURCE: `projects/platform/src/app/registration/registration-account-section.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - RegistrationFormComponent

COMPONENT_NAME: RegistrationGeoSectionComponent
TYPE: Utility
PURPOSE: Location, time zone and currency section of the registration form.
RESPONSIBILITIES:
  - Load choices through the geography service the page provides.
SOURCE: `projects/platform/src/app/registration/registration-geo-section.component.ts`
CALLS:
  - GeoLocationFieldsComponent — rendered in the template
  - TimeZoneSelectComponent — rendered in the template
  - GeoService — `currencies`
CALLED_BY:
  - RegistrationFormComponent

COMPONENT_NAME: RegistrationSuccessComponent
TYPE: Utility
PURPOSE: Confirmation shown after a registration.
RESPONSIBILITIES:
  - Render the title, text and app addresses; the page projects its own action.
SOURCE: `projects/platform/src/app/registration/registration-success.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - ClientRegistrationComponent
  - ClientRegisterComponent

COMPONENT_NAME: PlatformSettingChangesComponent
TYPE: Gateway
PURPOSE: Tab `/settings/history`: change history of platform settings.
RESPONSIBILITIES:
  - Keep the setting filter and page in the URL.
  - Format old and new values by setting kind.
SOURCE: `projects/platform/src/app/settings/platform-setting-changes.component.ts`
CALLS:
  - Router — navigation.
  - ValueChangePipe — rendered in the template
  - PaginatorComponent — rendered in the template
  - PlatformSettingChangesStore — `search`
  - PlatformSettingsStore — `ensureLoaded`, `byKey`
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - PlatformSettingsRoutes

COMPONENT_NAME: PlatformSettingListComponent
TYPE: Gateway
PURPOSE: Tab `/settings/values`: platform settings.
RESPONSIBILITIES:
  - Edit a value in the shared setting dialog.
  - Confirm and reset a value, reloading on a conflict.
  - Open the history filtered to one setting.
SOURCE: `projects/platform/src/app/settings/platform-setting-list.component.ts`
CALLS:
  - Router — navigation.
  - PlatformSettingsStore — `loading`, `error`, `load`, `loaded`, `settings`, `busyKeys`, …
  - NotificationService — `success`, `warn`, `error`
  - SettingValueDialogComponent — opened as a dialog
  - ConfirmDialogComponent — opened as a dialog
  - ApiErrorParser — `parse`
CALLED_BY:
  - PlatformSettingsRoutes

COMPONENT_NAME: PlatformSettingsPageComponent
TYPE: Gateway
PURPOSE: Page `/settings`: hosts the values and history tabs.
RESPONSIBILITIES:
  - Provide the settings and change stores to both tabs.
SOURCE: `projects/platform/src/app/settings/platform-settings-page.component.ts`
CALLS:
  - PlatformSettingsStore — provided for this component subtree
  - PlatformSettingChangesStore — provided for this component subtree
  - SegmentedTabsComponent — rendered in the template
CALLED_BY:
  - PlatformSettingsRoutes

### Shared UI — layout and page primitives

COMPONENT_NAME: ShellComponent
TYPE: Utility
PURPOSE: Generic application shell with sidenav, toolbar and content projection.
RESPONSIBILITIES:
  - Compose sidebar, toolbar and the projected content; emit `toggleSidebar` and `logout`.
SOURCE: `projects/shared/src/shared/components/shell/shell.component.ts`
CALLS:
  - SidebarComponent — navigation rail.
  - AppToolbarComponent — top bar.
CALLED_BY:
  - AdminLayoutComponent
  - PlatformLayoutComponent

COMPONENT_NAME: SidebarComponent
TYPE: Utility
PURPOSE: Sidenav navigation list.
RESPONSIBILITIES:
  - Render the brand and one nav item per `NavItem`.
SOURCE: `projects/shared/src/shared/components/sidebar/sidebar.component.ts`
CALLS:
  - AppBrandComponent — brand block.
  - SidebarNavItemComponent — nav rows.
CALLED_BY:
  - ShellComponent

COMPONENT_NAME: SidebarNavItemComponent
TYPE: Utility
PURPOSE: Single sidenav row bound to a router link.
RESPONSIBILITIES:
  - Render icon, label and active state.
SOURCE: `projects/shared/src/shared/components/sidebar-nav-item/sidebar-nav-item.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - SidebarComponent

COMPONENT_NAME: AppToolbarComponent
TYPE: Utility
PURPOSE: Top toolbar with title, sidebar toggle, time-travel display and logout.
RESPONSIBILITIES:
  - Render the title and optional controls; emit `toggleSidebar` and `logout`.
  - Show the time-travel display only when time travel is enabled.
SOURCE: `projects/shared/src/shared/components/app-toolbar/app-toolbar.component.ts`
CALLS:
  - TimeTravelStore — enablement flag.
  - TimeTravelDisplayComponent — simulated clock.
  - ToggleButtonComponent — controls.
CALLED_BY:
  - OperatorLayoutComponent
  - ShellComponent

COMPONENT_NAME: AppBrandComponent
TYPE: Utility
PURPOSE: Application brand block that routes home when activated.
RESPONSIBILITIES:
  - Render the injected brand name and navigate to the app root.
SOURCE: `projects/shared/src/shared/components/app-brand/app-brand.component.ts`
CALLS:
  - Router — navigate home.
  - UserStore — `currentUser`
CALLED_BY:
  - SidebarComponent

COMPONENT_NAME: BottomNavComponent
TYPE: Utility
PURPOSE: Mobile bottom tab bar.
RESPONSIBILITIES:
  - Render one tab per `NavItem`.
SOURCE: `projects/shared/src/shared/components/bottom-nav/bottom-nav.component.ts`
CALLS:
  - BottomNavItemComponent — tab rendering.
CALLED_BY:
  - OperatorLayoutComponent

COMPONENT_NAME: BottomNavItemComponent
TYPE: Utility
PURPOSE: Single bottom-nav tab bound to a router link.
RESPONSIBILITIES:
  - Render icon, label and active state.
SOURCE: `projects/shared/src/shared/components/bottom-nav-item/bottom-nav-item.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - BottomNavComponent

COMPONENT_NAME: PageHeaderComponent
TYPE: Utility
PURPOSE: The single screen header — back button, title, actions slot and identity slot.
RESPONSIBILITIES:
  - Render the title and projected content without wrapping; emit `back`.
SOURCE: `projects/shared/src/shared/components/page-header/page-header.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - ClientDetailsComponent
  - ClientPointsComponent
  - CustomerDetailComponent
  - CustomerFilePageComponent
  - DamageReportDetailComponent
  - EquipmentFilePageComponent
  - EquipmentTypeFilePageComponent
  - OperatorCashCollectionComponent
  - OperatorShiftClosureComponent
  - PointDetailPageComponent
  - PointFilePageComponent
  - RebuildDetailsComponent
  - RecountDetailsComponent
  - RentalAgreementComponent
  - RentalDashboardComponent
  - RentalDetailComponent
  - RentalDetailPageComponent
  - RestoreRunbookComponent
  - ReturnEquipmentScreenComponent
  - TariffFilePageComponent
  - TransactionDetailsPageComponent

COMPONENT_NAME: SegmentedTabsComponent
TYPE: Utility
PURPOSE: Equal-width tab bar supporting router-link and state-driven modes.
RESPONSIBILITIES:
  - Render tabs from `SegmentTab[]`; emit `tabSelect` in state mode.
SOURCE: `projects/shared/src/shared/components/segmented-tabs/segmented-tabs.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - AnalyticsPageComponent
  - BusinessPageComponent
  - CatalogFilePanelComponent
  - ClientDetailsComponent
  - CustomerDetailComponent
  - PlatformSettingsPageComponent
  - PointDetailPageComponent
  - ProfileSettingsComponent
  - RentalDashboardComponent
  - RentalHistoryTabComponent
  - RentalPriceControlComponent
  - ReturnComponent

COMPONENT_NAME: CardStackComponent
TYPE: Utility
PURPOSE: Vertical card container with panel and inset variants.
RESPONSIBILITIES:
  - Provide consistent card spacing for projected content.
SOURCE: `projects/shared/src/shared/components/card-stack/card-stack.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - RentalDetailComponent
  - RentalDetailPanelComponent
  - RentalEquipmentSectionComponent (create flow)
  - RentalEquipmentSectionComponent (detail flow)
  - RentalStep2Component
  - RentalTransactionsSectionComponent
  - ReturnEquipmentScreenComponent

COMPONENT_NAME: CollapsibleSectionComponent
TYPE: Utility
PURPOSE: Expandable section with loading and empty states.
RESPONSIBILITIES:
  - Toggle the projected body and emit `expandedChange`.
SOURCE: `projects/shared/src/shared/components/collapsible-section/collapsible-section.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - RentalDamageReportsSectionComponent
  - RentalTransactionsSectionComponent

COMPONENT_NAME: PaginatorComponent
TYPE: Utility
PURPOSE: The one paginator of every paged table.
RESPONSIBILITIES:
  - Offer sizes 10, 20 and 50 and first/last buttons.
SOURCE: `projects/shared/src/shared/components/paginator/paginator.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - BusinessHistoryComponent
  - CatalogImportChangesTableComponent
  - CatalogImportErrorsTableComponent
  - CatalogTransfersListComponent
  - ClientChangeHistoryComponent
  - ClientLimitHistoryComponent
  - ClientNotificationsComponent
  - ClientPointsComponent
  - ClientRebuildsComponent
  - ClientsListComponent
  - PlatformSettingChangesComponent
  - RecountsListComponent
  - TariffListComponent

COMPONENT_NAME: PointSwitcherComponent
TYPE: Utility
PURPOSE: Toolbar switcher of the working rental point.
RESPONSIBILITIES:
  - Emit `pointSelect`.
SOURCE: `projects/shared/src/shared/components/point-switcher/point-switcher.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - OperatorLayoutComponent

### Shared UI — buttons and atoms

COMPONENT_NAME: ButtonComponent
TYPE: Utility
PURPOSE: Text or icon button primitive.
RESPONSIBILITIES:
  - Render the label/icon and emit `activated`.
SOURCE: `projects/shared/src/shared/components/button/button.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - LogoutButtonComponent
  - ToggleButtonComponent

COMPONENT_NAME: CancelButtonComponent
TYPE: Utility
PURPOSE: Form cancel button that closes an ambient dialog when present.
RESPONSIBILITIES:
  - Close the optional `MatDialogRef` and emit `cancelled`.
SOURCE: `projects/shared/src/shared/components/cancel-button/cancel-button.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - AgreementDialogComponent
  - BusinessAdministratorDialogComponent
  - BusinessEditDialogComponent
  - ClientFormDialogComponent
  - CustomerCreateDialogComponent
  - CustomerEditComponent
  - EquipmentDialogComponent
  - EquipmentTypeDialogComponent
  - ManagerCreateDialogComponent
  - PointMoneyMoveDialogComponent
  - QrScanDialogComponent
  - SettingValueDialogComponent
  - ShiftClosureDialogComponent
  - TariffDialogComponent
  - TimeTravelDialogComponent
  - TopUpDialogComponent
  - UserCreateDialogComponent
  - UserEditDialogComponent
  - WithdrawDialogComponent

COMPONENT_NAME: SaveButtonComponent
TYPE: Utility
PURPOSE: Form save button with a busy state.
RESPONSIBILITIES:
  - Render the saving spinner and emit `save`.
SOURCE: `projects/shared/src/shared/components/save-button/save-button.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - CustomerEditComponent
  - EquipmentDialogComponent
  - EquipmentTypeDialogComponent
  - TariffDialogComponent

COMPONENT_NAME: ToggleButtonComponent
TYPE: Utility
PURPOSE: Pressed-state toggle button used for the sidebar menu.
RESPONSIBILITIES:
  - Render the pressed state and emit `toggled`.
SOURCE: `projects/shared/src/shared/components/toggle-button/toggle-button.component.ts`
CALLS:
  - ButtonComponent — rendered in the template
CALLED_BY:
  - AppToolbarComponent

COMPONENT_NAME: LogoutButtonComponent
TYPE: Utility
PURPOSE: Logout affordance.
RESPONSIBILITIES:
  - Emit `logout`.
SOURCE: `projects/shared/src/shared/components/logout-button/logout-button.component.ts`
CALLS:
  - ButtonComponent — rendered in the template
CALLED_BY:
  - NONE

COMPONENT_NAME: TopUpButtonComponent
TYPE: Utility
PURPOSE: Balance top-up affordance.
RESPONSIBILITIES:
  - Emit `confirm`.
SOURCE: `projects/shared/src/shared/components/top-up-button/top-up-button.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - CustomerAccountComponent
  - RentalBalanceWarningComponent
  - RentalCustomerPanelComponent

COMPONENT_NAME: WithdrawButtonComponent
TYPE: Utility
PURPOSE: Balance withdrawal affordance.
RESPONSIBILITIES:
  - Emit `confirm`.
SOURCE: `projects/shared/src/shared/components/withdraw-button/withdraw-button.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - CustomerAccountComponent
  - RentalCustomerPanelComponent

COMPONENT_NAME: DashboardCardComponent
TYPE: Utility
PURPOSE: Large navigation card.
RESPONSIBILITIES:
  - Render title and description; emit `activate`.
SOURCE: `projects/shared/src/shared/components/dashboard-card/dashboard-card.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - HomeComponent

COMPONENT_NAME: UserAvatarComponent
TYPE: Utility
PURPOSE: Avatar showing a photo or derived initials.
RESPONSIBILITIES:
  - Render the photo when present, otherwise the initials.
SOURCE: `projects/shared/src/shared/components/user-avatar/user-avatar.component.ts`
CALLS:
  - userInitials — derive initials from the display name.
CALLED_BY:
  - CustomerDetailComponent
  - CustomerPanelHeaderComponent
  - ProfileAccountComponent
  - ProfileMenuComponent

### Shared UI — badges and display

COMPONENT_NAME: RentalStatusBadgeComponent
TYPE: Utility
PURPOSE: Localized rental status badge.
RESPONSIBILITIES:
  - Map the status to label and colour via `rental-status.meta`.
SOURCE: `projects/shared/src/shared/components/rental-status-badge/rental-status-badge.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - RentalDetailPanelComponent
  - RentalTableComponent

COMPONENT_NAME: RentalPriceModeBadgeComponent
TYPE: Utility
PURPOSE: Price-mode badge, optionally interactive.
RESPONSIBILITIES:
  - Render the mode and discount; emit `pressed` when interactive.
SOURCE: `projects/shared/src/shared/components/rental-price-mode-badge/rental-price-mode-badge.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - RentalCostSectionComponent
  - RentalDetailSummaryComponent

COMPONENT_NAME: EquipmentBadgeComponent
TYPE: Utility
PURPOSE: Compact equipment identity badge.
RESPONSIBILITIES:
  - Render the UID and name.
SOURCE: `projects/shared/src/shared/components/equipment-badge/equipment-badge.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - CustomerRentalListItemComponent
  - RentalCardComponent
  - RentalEquipmentCellComponent

COMPONENT_NAME: EquipmentStatusBadgeComponent
TYPE: Utility
PURPOSE: Equipment status badge.
RESPONSIBILITIES:
  - Map the status slug to a localized label and colour.
SOURCE: `projects/shared/src/shared/components/equipment-status-badge/equipment-status-badge.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - NONE

COMPONENT_NAME: PenaltyStatusBadgeComponent
TYPE: Utility
PURPOSE: Penalty status badge.
RESPONSIBILITIES:
  - Map the penalty status to a localized label and colour.
SOURCE: `projects/shared/src/shared/components/penalty-status-badge/penalty-status-badge.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - DamageReportDetailComponent
  - DamageReportHistoryComponent
  - DamageReportListItemComponent

COMPONENT_NAME: CostBreakdownComponent
TYPE: Utility
PURPOSE: Renders a tariff cost breakdown as localized lines.
RESPONSIBILITIES:
  - Resolve each breakdown entry to its localized formula text.
SOURCE: `projects/shared/src/shared/components/cost-breakdown/cost-breakdown.component.ts`
CALLS:
  - resolveBreakdownMessage — localized breakdown copy.
  - BusinessCurrencyStore — `symbol`
CALLED_BY:
  - EquipmentUnitDetailsComponent

COMPONENT_NAME: GeoLocationFieldsComponent
TYPE: Utility
PURPOSE: Country / city / street fields bound to a `GeoLocationFormGroup` (`createGeoLocationGroup()` in `geo-location.form.ts`), built from three `ControlValueAccessor` autocompletes: `CountryAutocompleteComponent`, `CityAutocompleteComponent` (shows the region, keeps an unlisted typed name as a new city); `TimeZoneSelectComponent` is a separate reusable dropdown of the zones of a given country (`countryCode` input; a current value outside the list stays as an extra option), used by the point form and the business time zone dialog.
RESPONSIBILITIES:
  - Emit `countryChanged` and `zoneSuggested` on user choices; clear the city when the country changes.
  - Helpers: `geoLocationFormValue`, `syncGeoLocationEnabled`, `toGeoLocationWrite`, `isSameGeoLocation`, `applyGeoLocationErrors`.
SOURCE: `projects/shared/src/shared/components/geo/`
CALLS:
  - CountryAutocompleteComponent — rendered in the template
  - CityAutocompleteComponent — rendered in the template
CALLED_BY:
  - BusinessEditDialogComponent
  - ClientFormDialogComponent
  - PointProfileFormComponent
  - RegistrationGeoSectionComponent

COMPONENT_NAME: EquipmentTypeDropdownComponent
TYPE: Utility
PURPOSE: Equipment-type select implementing `ControlValueAccessor`.
RESPONSIBILITIES:
  - Bind the cached equipment types into a reactive form control.
SOURCE: `projects/shared/src/shared/components/equipment-type-dropdown/equipment-type-dropdown.component.ts`
CALLS:
  - EquipmentTypeStore — `types()`, `typesForEquipment()`.
CALLED_BY:
  - EquipmentDialogComponent
  - TariffDialogComponent

COMPONENT_NAME: EquipmentConditionFilterComponent
TYPE: Utility
PURPOSE: Multi-select equipment condition filter.
RESPONSIBILITIES:
  - Render the condition catalogue and emit `valueChange`.
SOURCE: `projects/shared/src/shared/components/equipment-condition-filter/equipment-condition-filter.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - EquipmentListComponent

COMPONENT_NAME: EquipmentUnitCardComponent
TYPE: Utility
PURPOSE: Equipment unit card with optional checkbox and remove control.
RESPONSIBILITIES:
  - Render the unit summary and details; emit `checkedChange` and `removed`.
SOURCE: `projects/shared/src/shared/components/equipment-unit/equipment-unit-card.component.ts`
CALLS:
  - EquipmentUnitSummaryComponent — identity row.
  - EquipmentUnitDetailsComponent — price and breakdown.
  - MoneyPipe — rendered in the template
  - PricePrefixPipe — rendered in the template
CALLED_BY:
  - RentalDetailPanelComponent
  - RentalEquipmentSectionComponent (create flow)
  - RentalEquipmentSectionComponent (detail flow)
  - ReturnEquipmentScreenComponent

COMPONENT_NAME: EquipmentUnitSummaryComponent
TYPE: Utility
PURPOSE: Equipment unit identity row.
RESPONSIBILITIES:
  - Render UID, model and status.
SOURCE: `projects/shared/src/shared/components/equipment-unit/equipment-unit-summary.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - EquipmentUnitCardComponent

COMPONENT_NAME: EquipmentUnitDetailsComponent
TYPE: Utility
PURPOSE: Planned cost, return point and breakdown block of an equipment card.
RESPONSIBILITIES:
  - Render the planned cost, the return point name (resolved from `returnPointSlug` via `CurrentPointStore.nameBySlug`, slug as fallback, truncated with an ellipsis and full name in the tooltip; only once returned) and the breakdown.
SOURCE: `projects/shared/src/shared/components/equipment-unit/equipment-unit-details.component.ts`
CALLS:
  - CostBreakdownComponent — breakdown lines.
  - MoneyPipe — rendered in the template
CALLED_BY:
  - EquipmentUnitCardComponent

COMPONENT_NAME: ClientExportStatusBadgeComponent
TYPE: Utility
PURPOSE: Status badge of a data export.
RESPONSIBILITIES:
  - Map the status to label and style.
SOURCE: `projects/shared/src/shared/components/client-export/client-export-status-badge.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - ClientExportsPanelComponent

COMPONENT_NAME: ClientStatusBadgeComponent
TYPE: Utility
PURPOSE: Status badge of a business.
RESPONSIBILITIES:
  - Map the status to label and style.
SOURCE: `projects/shared/src/shared/components/client-status-badge/client-status-badge.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - BusinessPageComponent
  - ClientDetailsComponent
  - ClientsListComponent

### Shared UI — customer

COMPONENT_NAME: CustomerDetailComponent
TYPE: Gateway
PURPOSE: Customer profile route host with tabbed child routes.
RESPONSIBILITIES:
  - Initialize the layout store from the route id.
  - Render the identity header, rating and the tab bar over the child outlet.
SOURCE: `projects/shared/src/shared/components/customer/profile-page/customer-detail.component.ts`
CALLS:
  - CustomerLayoutStore — `init()`, customer and balance.
  - CustomerRatingService — `getRating()`.
  - PageHeaderComponent — header and tabs.
  - SegmentedTabsComponent — header and tabs.
  - Location — back navigation.
  - CustomerStore — provided for this component subtree
  - CustomerFinanceStore — provided for this component subtree
  - RentalSearchStore — provided for this component subtree
  - CustomerTransactionsStore — provided for this component subtree
  - MoneyPipe — rendered in the template
  - UserAvatarComponent — rendered in the template
  - CustomerRatingBadgeComponent — rendered in the template
CALLED_BY:
  - CustomerProfileRoutes

COMPONENT_NAME: CustomerProfileComponent
TYPE: Gateway
PURPOSE: Profile tab — view and edit the customer's details.
RESPONSIBILITIES:
  - Toggle between view and edit and persist changes.
SOURCE: `projects/shared/src/shared/components/customer/profile-page/tabs/customer-profile/customer-profile.component.ts`
CALLS:
  - CustomerLayoutStore — the loaded customer.
  - CustomerStore — `update()`, `saving()`.
  - CustomerViewComponent — view and form.
  - CustomerEditComponent — view and form.
  - MatSnackBar — failure message.
  - NotificationService — `error`
  - ErrorMessageResolver — `resolve`
  - ApiErrorParser — `parse`
CALLED_BY:
  - CustomerProfileRoutes

COMPONENT_NAME: CustomerAccountComponent
TYPE: Gateway
PURPOSE: Account tab — balance with top-up and withdrawal actions.
RESPONSIBILITIES:
  - Render the balance and open the money dialogs.
  - Refresh the balance and invalidate the transaction list afterwards.
SOURCE: `projects/shared/src/shared/components/customer/profile-page/tabs/customer-account/customer-account.component.ts`
CALLS:
  - CustomerLayoutStore — the active customer id.
  - CustomerFinanceStore — `balance()`, `refreshBalance()`.
  - CustomerTransactionsStore — `invalidate()`.
  - TopUpDialogComponent — money movements.
  - WithdrawDialogComponent — money movements.
  - MatSnackBar — outcome message.
  - MoneyPipe — rendered in the template
  - TopUpButtonComponent — rendered in the template
  - WithdrawButtonComponent — rendered in the template
CALLED_BY:
  - CustomerProfileRoutes

COMPONENT_NAME: CustomerTransactionsComponent
TYPE: Gateway
PURPOSE: Transactions tab — paged transaction history for the customer.
RESPONSIBILITIES:
  - Load the first page and page through the history.
SOURCE: `projects/shared/src/shared/components/customer/profile-page/tabs/customer-transactions/customer-transactions.component.ts`
CALLS:
  - CustomerTransactionsStore — `load()`, `loadPage()`, list signals.
  - TransactionListItemComponent — row rendering.
CALLED_BY:
  - CustomerProfileRoutes

COMPONENT_NAME: CustomerRentalsComponent
TYPE: Gateway
PURPOSE: Rentals tab — the customer's rental history with a date-range filter.
RESPONSIBILITIES:
  - Run the paged rental search scoped to the customer and mirror the range into the URL.
SOURCE: `projects/shared/src/shared/components/customer/profile-page/tabs/customer-rentals/customer-rentals.component.ts`
CALLS:
  - RentalSearchStore — `search()`, `reload()`, list and page signals.
  - CustomerLayoutStore — the active customer id.
  - RentalDateRangeFilterComponent — range filter.
  - CustomerRentalListItemComponent — row rendering.
  - Router — URL state.
  - CurrentPointStore — `points`, `load`
CALLED_BY:
  - CustomerProfileRoutes

COMPONENT_NAME: CustomerPenaltiesComponent
TYPE: Gateway
PURPOSE: Penalties tab — damage reports and penalties raised against the customer.
RESPONSIBILITIES:
  - Run the paged damage-report search scoped to the customer, optionally filtered by rental.
SOURCE: `projects/shared/src/shared/components/customer/profile-page/tabs/customer-penalties/customer-penalties.component.ts`
CALLS:
  - DamageReportStore — `search()`, list and page signals.
  - CustomerLayoutStore — the active customer id.
  - PenaltyRentalFilterComponent — rental filter.
  - DamageReportListItemComponent — row rendering.
  - Router — URL state.
CALLED_BY:
  - CustomerProfileRoutes

COMPONENT_NAME: CustomerRentalListItemComponent
TYPE: Utility
PURPOSE: Rental row in the customer rentals tab, linking across apps.
RESPONSIBILITIES:
  - Render the rental summary and build a deployed link to the rental.
SOURCE: `projects/shared/src/shared/components/customer/profile-page/tabs/customer-rentals/customer-rental-list-item.component.ts`
CALLS:
  - MoneyPipe — rendered in the template
  - EquipmentBadgeComponent — rendered in the template
  - CurrentPointStore — `nameBySlug`
  - DeployedPath — `fromBase`
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - CustomerRentalsComponent

COMPONENT_NAME: RentalDateRangeFilterComponent
TYPE: Utility
PURPOSE: Date-range filter for the customer rentals tab.
RESPONSIBILITIES:
  - Emit `rangeChange` and `clear`.
SOURCE: `projects/shared/src/shared/components/customer/profile-page/tabs/customer-rentals/rental-date-range-filter.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - CustomerRentalsComponent

COMPONENT_NAME: PenaltyRentalFilterComponent
TYPE: Utility
PURPOSE: Rental-id filter for the customer penalties tab.
RESPONSIBILITIES:
  - Emit `rentalIdChange`.
SOURCE: `projects/shared/src/shared/components/customer/profile-page/tabs/customer-penalties/penalty-rental-filter.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - CustomerPenaltiesComponent

COMPONENT_NAME: CustomerViewComponent
TYPE: Utility
PURPOSE: Read-only customer details block.
RESPONSIBILITIES:
  - Render the customer fields; emit `edit`.
SOURCE: `projects/shared/src/shared/components/customer/customer-view/customer-view.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - CustomerProfileComponent

COMPONENT_NAME: CustomerEditComponent
TYPE: Utility
PURPOSE: Customer edit form.
RESPONSIBILITIES:
  - Patch the shared form from the input customer and emit the write model on save.
SOURCE: `projects/shared/src/shared/components/customer/customer-edit/customer-edit.component.ts`
CALLS:
  - CustomerFormProvider — form construction and write extraction.
  - CancelButtonComponent — rendered in the template
  - SaveButtonComponent — rendered in the template
  - server-errors.util — `applyServerErrors()`, `clearServerErrors()`
CALLED_BY:
  - CustomerProfileComponent

COMPONENT_NAME: CustomerFormProvider
TYPE: Utility
PURPOSE: Injectable factory owning the shared customer reactive form.
RESPONSIBILITIES:
  - Build the form with shared validators; patch values and extract `CustomerWrite`.
SOURCE: `projects/shared/src/shared/components/customer/customer-form.provider.ts`
CALLS:
  - PhoneValidators — phone rules.
CALLED_BY:
  - CustomerCreateDialogComponent
  - CustomerCreateInlineFormComponent
  - CustomerEditComponent

COMPONENT_NAME: CustomerCreateDialogComponent
TYPE: Utility
PURPOSE: Dialog for creating a customer.
RESPONSIBILITIES:
  - Validate and submit the form; close with the created customer.
SOURCE: `projects/shared/src/shared/components/customer/customer-create-dialog/customer-create-dialog.component.ts`
CALLS:
  - CustomerStore — `create()`, `saving()`.
  - CustomerFormProvider — form construction and write extraction.
  - MatSnackBar — failure message.
  - CancelButtonComponent — rendered in the template
  - NotificationService — `error`
  - ErrorMessageResolver — `resolve`
  - ApiErrorParser — `parse`
  - server-errors.util — `applyServerErrors()`, `clearServerErrors()`
CALLED_BY:
  - CustomerListComponent

COMPONENT_NAME: CustomerPanelHeaderComponent
TYPE: Utility
PURPOSE: Collapsible customer header with balance, rating and money actions.
RESPONSIBILITIES:
  - Render the identity line and balance pill; emit `toggled`.
SOURCE: `projects/shared/src/shared/components/customer/customer-panel-header/customer-panel-header.component.ts`
CALLS:
  - CustomerBalancePillComponent — balance pill.
  - CustomerRatingBadgeComponent — rating badge.
  - UserAvatarComponent — rendered in the template
CALLED_BY:
  - RentalCustomerPanelComponent

COMPONENT_NAME: CustomerBalancePillComponent
TYPE: Utility
PURPOSE: Balance pill coloured by sufficiency.
RESPONSIBILITIES:
  - Render the available balance and sufficiency state.
SOURCE: `projects/shared/src/shared/components/customer/customer-balance-pill/customer-balance-pill.component.ts`
CALLS:
  - MoneyPipe — rendered in the template
CALLED_BY:
  - CustomerPanelHeaderComponent

COMPONENT_NAME: CustomerRatingBadgeComponent
TYPE: Utility
PURPOSE: Customer rating badge.
RESPONSIBILITIES:
  - Render the rating value.
SOURCE: `projects/shared/src/shared/components/customer/customer-rating-badge/customer-rating-badge.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - CustomerDetailComponent
  - CustomerPanelHeaderComponent

COMPONENT_NAME: CustomerCommentsListComponent
TYPE: Utility
PURPOSE: List of operator comments on a customer.
RESPONSIBILITIES:
  - Render the comment entries.
SOURCE: `projects/shared/src/shared/components/customer/customer-comments-list/customer-comments-list.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - RentalCustomerPanelComponent

COMPONENT_NAME: CustomerRefComponent
TYPE: Utility
PURPOSE: Inline customer reference, optionally linked to the profile.
RESPONSIBILITIES:
  - Render the customer name and phone with an optional router link.
SOURCE: `projects/shared/src/shared/components/customer/customer-ref/customer-ref.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - RentalDetailSummaryComponent
  - RentalTableComponent

### Shared UI — rental, transactions, damage reports

COMPONENT_NAME: RentalPeriodSectionComponent
TYPE: Utility
PURPOSE: Rental period block reading the ambient rental store.
RESPONSIBILITIES:
  - Render start, expected and actual return times, overdue state and duration delta.
SOURCE: `projects/shared/src/shared/components/rental-period-section/rental-period-section.component.ts`
CALLS:
  - RentalStore — period and overdue signals.
  - DurationPipe — rendered in the template
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - RentalDetailComponent
  - RentalDetailSummaryComponent

COMPONENT_NAME: RentalAgreementDownloadComponent
TYPE: Utility
PURPOSE: Download control for the signed agreement PDF.
RESPONSIBILITIES:
  - Show the signature summary and trigger the PDF download.
SOURCE: `projects/shared/src/shared/components/rental-agreement-download/rental-agreement-download.component.ts`
CALLS:
  - RentalSignatureStore — `summary()`, `downloadPdf()`.
CALLED_BY:
  - RentalDetailComponent
  - RentalDetailPanelComponent

COMPONENT_NAME: SignaturePadComponent
TYPE: Utility
PURPOSE: Canvas signature capture with resize handling.
RESPONSIBILITIES:
  - Capture strokes, expose the PNG data URL and emit `emptyChanged`.
SOURCE: `projects/shared/src/shared/components/signature-pad/signature-pad.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - RentalAgreementComponent

COMPONENT_NAME: TransactionListItemComponent
TYPE: Utility
PURPOSE: Transaction row with optional balances, customer and deep links.
RESPONSIBILITIES:
  - Render the transaction kind, amount and links built from `document.baseURI`.
SOURCE: `projects/shared/src/shared/components/transaction/transaction-list-item.component.ts`
CALLS:
  - LocalTimestampPipe — rendered in the template
  - MoneyPipe — rendered in the template
  - DeployedPath — `fromBase`
  - makeMoney — `makeMoney()`
CALLED_BY:
  - CustomerTransactionsComponent
  - RentalReservedPanelComponent
  - RentalTransactionsSectionComponent
  - TransactionDetailsViewComponent
  - TransactionHistoryComponent

COMPONENT_NAME: TransactionDetailsViewComponent
TYPE: Utility
PURPOSE: Full transaction details view.
RESPONSIBILITIES:
  - Render header fields, customer, operator and the ledger tables.
SOURCE: `projects/shared/src/shared/components/transaction/transaction-details-view.component.ts`
CALLS:
  - TransactionEntriesTableComponent — ledger tables.
  - LocalTimestampPipe — rendered in the template
  - MoneyPipe — rendered in the template
  - TransactionListItemComponent — rendered in the template
CALLED_BY:
  - TransactionDetailsPageComponent

COMPONENT_NAME: TransactionEntriesTableComponent
TYPE: Utility
PURPOSE: Ledger entry table for a transaction.
RESPONSIBILITIES:
  - Render titled ledger entries.
SOURCE: `projects/shared/src/shared/components/transaction/transaction-entries-table.component.ts`
CALLS:
  - MoneyPipe — rendered in the template
CALLED_BY:
  - TransactionDetailsViewComponent

COMPONENT_NAME: PaymentMethodSelectComponent
TYPE: Utility
PURPOSE: Payment-method select implementing `ControlValueAccessor`.
RESPONSIBILITIES:
  - Offer cash, bank transfer and card terminal to a reactive form control.
SOURCE: `projects/shared/src/shared/components/payment-method/payment-method.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - TopUpDialogComponent
  - WithdrawDialogComponent

COMPONENT_NAME: DamageReportListItemComponent
TYPE: Utility
PURPOSE: Damage-report row.
RESPONSIBILITIES:
  - Render equipment, condition, penalty amount and status.
SOURCE: `projects/shared/src/shared/components/damage-report/damage-report-list-item.component.ts`
CALLS:
  - PenaltyStatusBadgeComponent — penalty status.
  - LocalTimestampPipe — rendered in the template
  - MoneyPipe — rendered in the template
CALLED_BY:
  - CustomerPenaltiesComponent
  - RentalDamageReportsSectionComponent

COMPONENT_NAME: DamageReportDetailComponent
TYPE: Gateway
PURPOSE: Damage-report detail screen shared by admin and operator routes.
RESPONSIBILITIES:
  - Load the report by route id and render items, penalty and status.
SOURCE: `projects/shared/src/shared/components/damage-report/damage-report-detail.component.ts`
CALLS:
  - DamageReportDetailStore — `load()`, `report()`, `error()`, `reload()`.
  - PageHeaderComponent — screen header.
  - Location — back navigation.
  - ValueChangePipe — rendered in the template
  - LocalTimestampPipe — rendered in the template
  - MoneyPipe — rendered in the template
  - PenaltyStatusBadgeComponent — rendered in the template
  - DeployedPath — `fromBase`
CALLED_BY:
  - AdminRoutes
  - DamageReportRoutes

### Shared UI — dialogs, health, profile, QR

COMPONENT_NAME: ConfirmDialogComponent
TYPE: Utility
PURPOSE: Generic confirmation dialog with an optional danger styling.
RESPONSIBILITIES:
  - Render title, message and buttons; close with the boolean result.
SOURCE: `projects/shared/src/shared/components/confirm-dialog/confirm-dialog.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - AgreementListComponent
  - BusinessSettingListComponent
  - BusinessSettingPointsComponent
  - CatalogFilePanelComponent
  - ClientRebuildsComponent
  - ManagersListComponent
  - PlatformSettingListComponent
  - PointStatusActionsComponent
  - PwaUpdateService
  - RentalDetailPanelComponent
  - RentalHistoryCardListComponent
  - UsersListComponent

COMPONENT_NAME: TopUpDialogComponent
TYPE: Utility
PURPOSE: Records a customer deposit.
RESPONSIBILITIES:
  - Capture amount, payment method, source and the rental point the money lands at; submit the deposit and close with the result.
  - Show the point field when `ALWAYS_CHOOSE_MONEY_POINT` is set (admin) or no working point is set; `scope.not_established` reveals and clears it so the user picks a point.
SOURCE: `projects/shared/src/shared/components/top-up-dialog/top-up-dialog.component.ts`
CALLS:
  - CustomerFinanceStore — `recordDeposit(write, pointSlug)` (sent as `X-Point-Slug`, global error toast suppressed).
  - PaymentMethodSelectComponent — method selection.
  - MoneyPointFieldComponent — point selection from `CurrentPointStore.points()`.
  - MoneyPointErrorHandler — `scope.not_established` → point choice; `finance.point.inactive` / `finance.point.permanently_closed` and others → localized `NotificationService` error.
  - CancelButtonComponent — rendered in the template
  - MaxDecimalsDirective — rendered in the template
  - CurrentPointStore — `currentSlug`
CALLED_BY:
  - CustomerAccountComponent
  - RentalDetailComponent
  - RentalStep2Component
  - ReturnEquipmentScreenComponent

COMPONENT_NAME: WithdrawDialogComponent
TYPE: Utility
PURPOSE: Records a customer withdrawal, bounded by the available balance.
RESPONSIBILITIES:
  - Capture amount, method and the rental point the payout leaves from, validate against the available balance, submit and close.
  - Same point-field rules as TopUpDialogComponent.
SOURCE: `projects/shared/src/shared/components/withdraw-dialog/withdraw-dialog.component.ts`
CALLS:
  - CustomerFinanceStore — `recordWithdrawal(write, pointSlug)` (sent as `X-Point-Slug`, global error toast suppressed).
  - maxWithdrawAmountValidator — amount ceiling.
  - PaymentMethodSelectComponent — method selection.
  - MoneyPointFieldComponent — point selection.
  - MoneyPointErrorHandler — error routing as in TopUpDialogComponent.
  - CancelButtonComponent — rendered in the template
  - MoneyPipe — rendered in the template
  - MaxDecimalsDirective — rendered in the template
  - CurrentPointStore — `currentSlug`
CALLED_BY:
  - CustomerAccountComponent
  - RentalDetailComponent
  - RentalStep2Component
  - ReturnEquipmentScreenComponent

COMPONENT_NAME: TemporaryPasswordDialogComponent
TYPE: Utility
PURPOSE: Shows a generated temporary password with a copy control.
RESPONSIBILITIES:
  - Render the password once and copy it to the clipboard on request.
SOURCE: `projects/shared/src/shared/components/temporary-password-dialog/temporary-password-dialog.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - ManagerCreateDialogComponent
  - UserCreateDialogComponent
  - UsersListComponent

COMPONENT_NAME: TimeTravelDialogComponent
TYPE: Utility
PURPOSE: Sets or resets the simulated server clock.
RESPONSIBILITIES:
  - Capture the target time and apply or reset it.
SOURCE: `projects/shared/src/shared/components/time-travel-dialog/time-travel-dialog.component.ts`
CALLS:
  - CancelButtonComponent — rendered in the template
CALLED_BY:
  - TimeTravelDisplayComponent

COMPONENT_NAME: TimeTravelDisplayComponent
TYPE: Utility
PURPOSE: Toolbar chip showing the simulated clock.
RESPONSIBILITIES:
  - Render the simulated time and open the time-travel dialog.
SOURCE: `projects/shared/src/shared/components/time-travel-display/time-travel-display.component.ts`
CALLS:
  - TimeTravelDialogComponent — clock control.
CALLED_BY:
  - AppToolbarComponent

COMPONENT_NAME: HealthIndicatorComponent
TYPE: Utility
PURPOSE: Backend health pill with a CDK overlay tooltip.
RESPONSIBILITIES:
  - Render the status colour and build the tooltip lines from components, server info and last check time.
SOURCE: `projects/shared/src/shared/components/health-indicator/health-indicator.component.ts`
CALLS:
  - HealthService — status, components, server info, last checked, error.
  - HealthTooltipComponent — tooltip body.
CALLED_BY:
  - AdminLayoutComponent
  - OperatorLayoutComponent
  - PlatformLayoutComponent

COMPONENT_NAME: HealthTooltipComponent
TYPE: Utility
PURPOSE: Tooltip body listing health lines.
RESPONSIBILITIES:
  - Render one row per tooltip line.
SOURCE: `projects/shared/src/shared/components/health-indicator/health-tooltip.component.ts`
CALLS:
  - HealthTooltipLineComponent — row rendering.
CALLED_BY:
  - HealthIndicatorComponent

COMPONENT_NAME: HealthTooltipLineComponent
TYPE: Utility
PURPOSE: Single label/value row of the health tooltip.
RESPONSIBILITIES:
  - Render the label and value.
SOURCE: `projects/shared/src/shared/components/health-indicator/health-tooltip-line.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - HealthTooltipComponent

COMPONENT_NAME: ProfileMenuComponent
TYPE: Utility
PURPOSE: Avatar menu with the settings link and logout.
RESPONSIBILITIES:
  - Render the current user and emit `logout`.
SOURCE: `projects/shared/src/shared/components/profile-menu/profile-menu.component.ts`
CALLS:
  - UserStore — `currentUser()`.
  - UserAvatarComponent — avatar rendering.
CALLED_BY:
  - AdminLayoutComponent
  - OperatorLayoutComponent
  - PlatformLayoutComponent

COMPONENT_NAME: ProfileSettingsComponent
TYPE: Utility
PURPOSE: Profile settings route host with tabbed child routes.
RESPONSIBILITIES:
  - Render the header and tab bar over the child outlet.
SOURCE: `projects/shared/src/shared/components/profile-settings/profile-settings.component.ts`
CALLS:
  - SegmentedTabsComponent — rendered in the template
CALLED_BY:
  - ProfileSettingsRoutes

COMPONENT_NAME: ProfileAccountComponent
TYPE: Utility
PURPOSE: Account tab of profile settings.
RESPONSIBILITIES:
  - Edit and save the display name and contact fields.
SOURCE: `projects/shared/src/shared/components/profile-settings/profile-account.component.ts`
CALLS:
  - UserStore — `currentUser()`.
  - ProfileStore — `saveProfile()`.
  - UserAvatarComponent — avatar rendering.
  - AccountPhoneFieldComponent — rendered in the template
  - NotificationService — `error`
  - ErrorMessageResolver — `resolve`
  - ApiErrorParser — `parse`
  - server-errors.util — `applyServerErrors()`, `clearServerErrors()`
CALLED_BY:
  - ProfileSettingsRoutes

COMPONENT_NAME: ProfileSecurityComponent
TYPE: Utility
PURPOSE: Security tab — change password.
RESPONSIBILITIES:
  - Validate against the password policy, submit and report the outcome.
SOURCE: `projects/shared/src/shared/components/profile-settings/profile-security.component.ts`
CALLS:
  - ProfileStore — `changePassword()`, `saving()`.
  - passwordPolicyValidator — password rules.
  - passwordsMatchValidator — password rules.
  - NotificationService — outcome reporting.
  - ErrorMessageResolver — outcome reporting.
  - ApiErrorParser — `parse`
  - server-errors.util — `applyServerErrors()`, `clearServerErrors()`
CALLED_BY:
  - ProfileSettingsRoutes

COMPONENT_NAME: ProfilePreferencesComponent
TYPE: Utility
PURPOSE: Preferences tab — locale and theme.
RESPONSIBILITIES:
  - Persist preference patches as they change.
SOURCE: `projects/shared/src/shared/components/profile-settings/profile-preferences.component.ts`
CALLS:
  - UserStore — `preferences()`.
  - ProfileStore — `savePreferences()`.
CALLED_BY:
  - ProfileSettingsRoutes

COMPONENT_NAME: ProfileConnectedComponent
TYPE: Utility
PURPOSE: Connected-accounts tab (static placeholder — no provider is wired).
RESPONSIBILITIES:
  - Render the not-connected state.
SOURCE: `projects/shared/src/shared/components/profile-settings/profile-connected.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - ProfileSettingsRoutes

COMPONENT_NAME: QrScannerComponent
TYPE: Utility
PURPOSE: Camera QR/barcode scanner.
RESPONSIBILITIES:
  - Acquire the camera stream, run detection and emit `scanned` or a typed `scanError`.
  - Release camera tracks on destroy.
SOURCE: `projects/shared/src/shared/components/qr-scanner/qr-scanner.component.ts`
CALLS:
  - BarcodeScannerService — detector creation and detection.
  - QR_PAYLOAD_PARSER — extract the UID from the payload.
CALLED_BY:
  - QrScanDialogComponent

COMPONENT_NAME: QrScanDialogComponent
TYPE: Utility
PURPOSE: Dialog wrapper around the scanner, closing with the scanned UID.
RESPONSIBILITIES:
  - Host the scanner and close with the decoded value.
SOURCE: `projects/shared/src/shared/components/qr-scanner/qr-scan-dialog.component.ts`
CALLS:
  - QrScannerComponent — camera scanning.
  - CancelButtonComponent — rendered in the template
CALLED_BY:
  - HomeReturnTabComponent
  - OtherPointReturnTabComponent
  - RentalEquipmentSectionComponent (create flow)

COMPONENT_NAME: BarcodeScannerService
TYPE: Service
PURPOSE: Detector factory abstracting the native and polyfilled barcode detectors.
RESPONSIBILITIES:
  - Create a `QrDetector` and run detection against a video frame.
SOURCE: `projects/shared/src/shared/components/qr-scanner/barcode-scanner.service.ts`
CALLS:
  - NONE
CALLED_BY:
  - QrScannerComponent

### Shared UI — setup, geography, files and settings

COMPONENT_NAME: AccountPhoneFieldComponent
TYPE: Utility
PURPOSE: Phone field for account forms.
RESPONSIBILITIES:
  - Render the given control with its errors.
SOURCE: `projects/shared/src/shared/components/account-phone-field/account-phone-field.component.ts`
CALLS:
  - NONE
CALLED_BY:
  - ManagerCreateDialogComponent
  - ProfileAccountComponent
  - UserCreateDialogComponent
  - UserEditDialogComponent

COMPONENT_NAME: ClientExportsPanelComponent
TYPE: Utility
PURPOSE: Data exports panel shared by admin and platform.
RESPONSIBILITIES:
  - List exports with size and status.
  - Request a new export unless one is pending.
SOURCE: `projects/shared/src/shared/components/client-export/client-exports-panel.component.ts`
CALLS:
  - ClientExportsStore — `rows`, `load`, `request`, `reload`
  - FileSizePipe — rendered in the template
  - ClientExportStatusBadgeComponent — rendered in the template
  - NotificationService — `info`, `success`, `error`
  - ErrorMessageResolver — `resolve`
  - ApiErrorParser — `parse`
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - ClientDetailsComponent
  - ExportsPageComponent

COMPONENT_NAME: FileDownloadPageComponent
TYPE: Gateway
PURPOSE: Page `/downloads/:token` of admin and platform: download a prepared file.
RESPONSIBILITIES:
  - Load the file description.
  - Download the file and reload the page state when the link expired.
SOURCE: `projects/shared/src/shared/components/file-download/file-download-page.component.ts`
CALLS:
  - StoredFileDownloadStore — `error`, `load`, `download`, `reload`
  - FileSizePipe — rendered in the template
  - NotificationService — `error`
  - ErrorMessageResolver — `resolve`
  - ApiErrorParser — `parse`
  - LocalTimestampPipe — rendered in the template
CALLED_BY:
  - AdminRoutes
  - PlatformRoutes

COMPONENT_NAME: CityAutocompleteComponent
TYPE: Utility
PURPOSE: City autocomplete within a chosen country.
RESPONSIBILITIES:
  - Search cities.
  - Keep an unlisted typed name as a new city.
SOURCE: `projects/shared/src/shared/components/geo/city-autocomplete.component.ts`
CALLS:
  - GeoAutocompleteBase — base class
  - GeoService — `cities`
CALLED_BY:
  - GeoLocationFieldsComponent

COMPONENT_NAME: CountryAutocompleteComponent
TYPE: Utility
PURPOSE: Country autocomplete.
RESPONSIBILITIES:
  - Search countries and accept only a listed one.
SOURCE: `projects/shared/src/shared/components/geo/country-autocomplete.component.ts`
CALLS:
  - GeoAutocompleteBase — base class
  - GeoService — `countries`
CALLED_BY:
  - GeoLocationFieldsComponent

COMPONENT_NAME: GeoAutocompleteBase
TYPE: Utility
PURPOSE: Base class of the geography autocompletes.
RESPONSIBILITIES:
  - Turn typed text into a value and emit the picked item.
SOURCE: `projects/shared/src/shared/components/geo/geo-autocomplete.base.ts`
CALLS:
  - GeoControlBase — base class
CALLED_BY:
  - CityAutocompleteComponent
  - CountryAutocompleteComponent

COMPONENT_NAME: GeoControlBase
TYPE: Utility
PURPOSE: Base `ControlValueAccessor` of the geography controls.
RESPONSIBILITIES:
  - Connect to the form control and expose its error state.
SOURCE: `projects/shared/src/shared/components/geo/geo-control.base.ts`
CALLS:
  - NONE
CALLED_BY:
  - GeoAutocompleteBase
  - TimeZoneSelectComponent

COMPONENT_NAME: TimeZoneSelectComponent
TYPE: Utility
PURPOSE: Time zone dropdown of a country.
RESPONSIBILITIES:
  - List the country's zones with offsets.
  - Keep a current value that is not in the list.
SOURCE: `projects/shared/src/shared/components/geo/time-zone-select.component.ts`
CALLS:
  - GeoControlBase — base class
  - GeoService — `countryTimeZones`
CALLED_BY:
  - ClientFormDialogComponent
  - PointProfileFormComponent
  - RegistrationGeoSectionComponent

COMPONENT_NAME: MoneyPointErrorHandler
TYPE: Service
PURPOSE: Error handling shared by the money dialogs with a point field.
RESPONSIBILITIES:
  - Clear the point field when the backend reports no operating scope, otherwise toast the message.
SOURCE: `projects/shared/src/shared/components/money-point-field/money-point-error.handler.ts`
CALLS:
  - ErrorMessageResolver — `resolve`
  - NotificationService — `error`
  - ApiErrorParser — `parse`
CALLED_BY:
  - TopUpDialogComponent
  - WithdrawDialogComponent

COMPONENT_NAME: MoneyPointFieldComponent
TYPE: Utility
PURPOSE: Select of the rental point that receives or pays money.
RESPONSIBILITIES:
  - Load the points when none are loaded.
SOURCE: `projects/shared/src/shared/components/money-point-field/money-point-field.component.ts`
CALLS:
  - CurrentPointStore — `points`, `load`
CALLED_BY:
  - TopUpDialogComponent
  - WithdrawDialogComponent

COMPONENT_NAME: SettingValueDialogComponent
TYPE: Utility
PURPOSE: Dialog that changes one setting value, shared by business, point and platform settings.
RESPONSIBILITIES:
  - Show current and default values, the rules and an input for the setting kind.
  - Validate on the client and show server violations on the field.
  - On a version conflict warn, reload the list and close.
SOURCE: `projects/shared/src/shared/components/setting-dialog/setting-value-dialog.component.ts`
CALLS:
  - CancelButtonComponent — rendered in the template
  - DatePatternLegendComponent — rendered in the template
  - NotificationService — `success`, `warn`, `error`
  - ApiErrorParser — `parse`
  - BusinessSettingMapper — `violationsFromParams`
  - server-errors.util — `applyServerErrors()`, `clearServerErrors()`
  - BusinessSettingsStore — through the `SETTING_EDIT_STORE` token
  - PlatformSettingsStore — through the `SETTING_EDIT_STORE` token
CALLED_BY:
  - BusinessSettingListComponent
  - BusinessSettingPointsComponent
  - PlatformSettingListComponent

### Shared UI — directives, pipes and utilities

COMPONENT_NAME: MaxDecimalsDirective
TYPE: Utility
PURPOSE: Truncates input beyond the configured number of decimal places.
RESPONSIBILITIES:
  - Rewrite the input value and re-dispatch the input event.
SOURCE: `projects/shared/src/shared/directives/max-decimals.directive.ts`
CALLS:
  - truncateDecimalPlaces — truncation helper.
CALLED_BY:
  - InlineNumberInputComponent
  - OperatorCollectionFormComponent
  - PointMoneyMoveDialogComponent
  - ReportDamageSheetComponent
  - ShiftCountFormComponent
  - TopUpDialogComponent
  - WithdrawDialogComponent

COMPONENT_NAME: PhoneCharactersOnlyDirective
TYPE: Utility
PURPOSE: Restricts an input to phone characters on typing and paste.
RESPONSIBILITIES:
  - Filter keydown, input and paste events.
SOURCE: `projects/shared/src/shared/directives/phone-characters-only.directive.ts`
CALLS:
  - NONE
CALLED_BY:
  - CustomerCreateInlineFormComponent
  - CustomerSearchInputComponent
  - RentalFilterComponent
  - TransactionFilterComponent

COMPONENT_NAME: MoneyPipe
TYPE: Utility
PURPOSE: Formats a `Money` value, optionally signed.
RESPONSIBILITIES:
  - Render the amount with its currency symbol.
SOURCE: `projects/shared/src/shared/pipes/money.pipe.ts`
CALLS:
  - BusinessCurrencyStore — `symbol`
CALLED_BY:
  - ChangePriceSheetComponent
  - CustomerAccountComponent
  - CustomerBalancePillComponent
  - CustomerDetailComponent
  - CustomerEquipmentTableComponent
  - CustomerRentalListItemComponent
  - CustomerSpendTableComponent
  - DamageReportDetailComponent
  - DamageReportHistoryComponent
  - DamageReportListItemComponent
  - EquipmentUnitCardComponent
  - EquipmentUnitDetailsComponent
  - RentalAgreementComponent
  - RentalBalanceWarningComponent
  - RentalCostFooterComponent
  - RentalCostSectionComponent
  - RentalDetailComponent
  - RentalDetailSummaryComponent
  - RentalPriceControlComponent
  - RentalReservedPanelHeaderComponent
  - RentalTableComponent
  - ReturnSettlementSummaryComponent
  - RevenueBucketTableComponent
  - RevenueTotalsComponent
  - TransactionDetailsViewComponent
  - TransactionEntriesTableComponent
  - TransactionListItemComponent
  - WithdrawDialogComponent

COMPONENT_NAME: LocalTimestampPipe
TYPE: Utility
PURPOSE: Formats a timestamp in the active locale.
RESPONSIBILITIES:
  - Render the locale's `short` date-time format or the empty placeholder.
SOURCE: `projects/shared/src/shared/pipes/local-timestamp.pipe.ts`
CALLS:
  - NONE
CALLED_BY:
  - AgreementListComponent
  - BusinessHistoryComponent
  - BusinessProfileComponent
  - BusinessSettingHistoryComponent
  - CatalogTransfersListComponent
  - ClientChangeHistoryComponent
  - ClientExportsPanelComponent
  - ClientLimitHistoryComponent
  - ClientNotificationsComponent
  - ClientOverviewComponent
  - ClientRebuildsComponent
  - ClientUsageRecountComponent
  - ClientsListComponent
  - CustomerRentalListItemComponent
  - DamageReportDetailComponent
  - DamageReportHistoryComponent
  - DamageReportListItemComponent
  - FileDownloadPageComponent
  - ManagersListComponent
  - PlatformSettingChangesComponent
  - PointMovementTableComponent
  - RebuildDetailsComponent
  - RecountDetailsComponent
  - RecountsListComponent
  - RentalDetailPanelComponent
  - RentalPeriodSectionComponent
  - RentalTableComponent
  - RestoreRunStepsComponent
  - RestoreRunbookComponent
  - ReturnableRentalCardComponent
  - TransactionDetailsViewComponent
  - TransactionListItemComponent
  - UsersListComponent

COMPONENT_NAME: DurationPipe
TYPE: Utility
PURPOSE: Formats a minute count as a human duration.
RESPONSIBILITIES:
  - Render hours and minutes, optionally signed.
SOURCE: `projects/shared/src/shared/pipes/duration.pipe.ts`
CALLS:
  - NONE
CALLED_BY:
  - RentalAgreementComponent
  - RentalCardComponent
  - RentalPeriodSectionComponent

COMPONENT_NAME: ShortIdPipe
TYPE: Utility
PURPOSE: Shortens long identifiers for display.
RESPONSIBILITIES:
  - Render the trailing visible characters of an id.
SOURCE: `projects/shared/src/shared/pipes/short-id.pipe.ts`
CALLS:
  - NONE
CALLED_BY:
  - PointMovementTableComponent
  - RentalDetailPanelComponent
  - RentalTableComponent

COMPONENT_NAME: TruncatePipe
TYPE: Utility
PURPOSE: Truncates long text to a maximum length.
RESPONSIBILITIES:
  - Render a shortened string with an ellipsis.
SOURCE: `projects/shared/src/shared/pipes/truncate.pipe.ts`
CALLS:
  - NONE
CALLED_BY:
  - EquipmentListComponent

COMPONENT_NAME: PricePrefixPipe
TYPE: Utility
PURPOSE: Prefixes a price with the approximate or final marker.
RESPONSIBILITIES:
  - Render the localized price prefix.
SOURCE: `projects/shared/src/shared/pipes/price-prefix.pipe.ts`
CALLS:
  - NONE
CALLED_BY:
  - EquipmentUnitCardComponent

COMPONENT_NAME: DeployedPath
TYPE: Utility
PURPOSE: Single source of truth for the deployed URL shape (origin, prefix, app, locale, route).
RESPONSIBILITIES:
  - Parse the base URI and current location into prefix, app, locale and route parts.
  - Rebuild URLs immutably through `withApp()`, `withLocale()` and `withRoute()`.
  - Keep app and locale segment maps in one place.
SOURCE: `projects/shared/src/shared/utils/deployed-path.ts`
CALLS:
  - NONE
CALLED_BY:
  - `auth.config.ts`
  - CustomerRentalListItemComponent
  - DamageReportDetailComponent
  - DamageReportHistoryComponent
  - `dev-login.ts`
  - HomeComponent
  - LocaleRedirectService
  - `tenant-base.ts`
  - TransactionListItemComponent
  - UserStore

COMPONENT_NAME: Labels
TYPE: Utility
PURPOSE: The `$localize` catalogue of user-visible UI strings.
RESPONSIBILITIES:
  - Provide every static label and label map used in templates and TypeScript.
SOURCE: `projects/shared/src/shared/constant/labels.ts`
CALLS:
  - NONE
CALLED_BY:
  - All components in `projects/admin`, `projects/operator`, `projects/gateway` and `projects/shared/src/shared`

COMPONENT_NAME: FormErrorMessages
TYPE: Utility
PURPOSE: The `$localize` catalogue of reactive-form validation messages.
RESPONSIBILITIES:
  - Provide the message for each validator key used across the workspace.
SOURCE: `projects/shared/src/shared/validators/form-error-messages.ts`
CALLS:
  - NONE
CALLED_BY:
  - All dialog and form components

COMPONENT_NAME: server-errors.util
TYPE: Utility
PURPOSE: Binds backend field errors onto reactive form controls.
RESPONSIBILITIES:
  - `applyServerErrors` sets a `server` error per matching control and returns unmatched messages.
  - `resolveGeneralErrors` extracts non-field messages; `clearServerErrors` resets them.
SOURCE: `projects/shared/src/core/errors/server-errors.util.ts`
CALLS:
  - ErrorMessageResolver — localize each field error.
CALLED_BY:
  - AgreementDialogComponent
  - BusinessEditDialogComponent
  - ChangePasswordComponent
  - ChangePriceSheetComponent
  - `client-form.ts`
  - `registration-form.ts`
  - ClientFiguresComponent
  - ClientFormDialogComponent
  - ClientLimitDialogComponent
  - RegistrationFormComponent
  - ClientStatusDialogComponent
  - CustomerCreateDialogComponent
  - CustomerEditComponent
  - EquipmentDialogComponent
  - ErrorMessages
  - `geo-location.form.ts`
  - ManagerCreateDialogComponent
  - OperatorCollectionFormComponent
  - PasswordLinkComponent
  - PointMoneyMoveDialogComponent
  - PointProfileFormComponent
  - ProfileAccountComponent
  - ProfileSecurityComponent
  - ReportDamageSheetComponent
  - RestoreDialogErrors
  - `server-errors.util.ts`
  - SettingValueDialogComponent
  - ShiftCountFormComponent
  - UserCreateDialogComponent
  - UserEditDialogComponent

COMPONENT_NAME: suppressErrorNotification
TYPE: Utility
PURPOSE: Builds the `HttpContext` that opts a request out of the global error toast.
RESPONSIBILITIES:
  - Set `SUPPRESS_ERROR_NOTIFICATION` so a caller can handle the error locally.
SOURCE: `projects/shared/src/core/errors/http-error-context.ts`
CALLS:
  - NONE
CALLED_BY:
  - AccountNameResolver
  - AgreementSigningStore
  - AgreementTemplateStore
  - AnalyticsRebuildDetailsStore
  - BusinessActivationService
  - BusinessAdministratorDialogComponent
  - BusinessCurrencyStore
  - BusinessEditDialogComponent
  - BusinessPageComponent
  - BusinessProfileComponent
  - PlatformBusinessRegistrationApi
  - PublicBusinessRegistrationApi
  - BusinessSettingHistoryStore
  - BusinessSettingsStore
  - CatalogFileDownloadService
  - CatalogTransfersStore
  - ChangePasswordComponent
  - ClientChangeHistoryStore
  - ClientDetailsComponent
  - ClientExportsStore
  - ClientFiguresStore
  - ClientFormDialogComponent
  - ClientLimitHistoryStore
  - ClientLimitsStore
  - ClientNotificationsStore
  - ClientPointsStore
  - ClientRebuildsStore
  - RegistrationFormComponent
  - ClientRegistryStore
  - CurrentPointStore
  - CustomerAnalyticsStore
  - CustomerCatalogFileService
  - CustomerEquipmentBreakdownStore
  - CustomerFinanceStore
  - CustomerNameResolver
  - CustomerStore
  - DamageReportDetailStore
  - DamageReportStore
  - EquipmentCatalogFileService
  - EquipmentDialogComponent
  - EquipmentTypeCatalogFileService
  - EquipmentTypeRevenueSource
  - EquipmentUnitRevenueSource
  - ManagerCreateDialogComponent
  - ManagersListComponent
  - OperatorRevenueSource
  - OwnBusinessHistoryStore
  - OwnBusinessStore
  - PasswordLinkStore
  - PlatformSettingChangesStore
  - PlatformSettingsStore
  - PointAdminStore
  - PointFinanceService
  - PointProfileFormComponent
  - PointRevenueSource
  - ProfileStore
  - RentalListStore
  - RentalPointCatalogFileService
  - RentalSearchStore
  - RentalSignatureStore
  - RentalStore
  - RentalTransactionsStore
  - ReportDamageSheetComponent
  - RestoreRunService
  - ReturnableRentalLookupStore
  - StaffNameResolver
  - StoredFileDownloadStore
  - TariffCatalogFileService
  - TariffStore
  - TemporaryPasswordStore
  - TransactionDetailsStore
  - TransactionSearchStore
  - UsageRecountDetailsStore
  - UsageRecountsStore
  - UsageStore
  - UserCreateDialogComponent
  - UserEditDialogComponent
  - UsersListComponent

COMPONENT_NAME: FixedMoneyPipe
TYPE: Utility
PURPOSE: Formats `Money | null` with two decimals and locale grouping; `—` for unknown; signed mode uses `+` / `−`.
RESPONSIBILITIES:
  - `fixedMoney` pipe and the pure `formatFixedMoney(value, locale, signed)` function.
SOURCE: `projects/shared/src/shared/pipes/fixed-money.pipe.ts`
CALLS:
  - BusinessCurrencyStore — `symbol`
CALLED_BY:
  - OperatorCollectionFormComponent
  - OperatorFinanceReceiptComponent
  - PointBalancePillComponent
  - PointBankCardComponent
  - PointCashCardComponent
  - PointListComponent
  - PointMoneyMoveDialogComponent
  - PointMoneySummaryCardsComponent
  - PointMovementTableComponent
  - PointResultsStripComponent
  - PointResultsTabComponent
  - PointTerminalCardComponent
  - ShiftBreakdownComponent
  - ShiftCountFormComponent

COMPONENT_NAME: BusinessPeriod
TYPE: Utility
PURPOSE: Business-clock period helpers for point finance.
RESPONSIBILITIES:
  - `currentMonthToDate(now)` → inclusive `{ from: first of month, to: today }`; `monthName(date, locale)` → stand-alone localized month name.
  - `sinceDayOf(start, now)` → period from the calendar day of `start` to `now`.
SOURCE: `projects/shared/src/shared/utils/business-period.util.ts`
CALLS:
  - NONE
CALLED_BY:
  - PointCashTabComponent
  - PointListViewStore
  - PointOperationsTabComponent
  - PointResultsTabComponent
  - PointTransfersTabComponent

COMPONENT_NAME: PointPeriodRule
TYPE: Utility
PURPOSE: Validates a point-finance period: required, end not before start, at most 366 days inclusive.
RESPONSIBILITIES:
  - `validate(from, to)` → `null | 'REQUIRED' | 'ORDER' | 'TOO_LONG'`.
SOURCE: `projects/shared/src/shared/utils/point-period.rule.ts`
CALLS:
  - daysInclusive — used
CALLED_BY:
  - PointMovementsStore
  - PointPeriodFilterComponent
  - PointResultsStore

COMPONENT_NAME: FileSizePipe
TYPE: Utility
PURPOSE: Formats a byte count.
RESPONSIBILITIES:
  - Render a localized size.
SOURCE: `projects/shared/src/shared/pipes/file-size.pipe.ts`
CALLS:
  - NONE
CALLED_BY:
  - CatalogFileDropzoneComponent
  - ClientExportsPanelComponent
  - FileDownloadPageComponent

COMPONENT_NAME: ValueChangePipe
TYPE: Utility
PURPOSE: Formats an "old → new" value pair.
RESPONSIBILITIES:
  - Render both values.
SOURCE: `projects/shared/src/shared/pipes/value-change.pipe.ts`
CALLS:
  - NONE
CALLED_BY:
  - BusinessHistoryComponent
  - BusinessSettingHistoryComponent
  - ClientChangeHistoryComponent
  - ClientLimitHistoryComponent
  - DamageReportDetailComponent
  - PlatformSettingChangesComponent
  - RecountDetailsComponent

---

## Component Call Sequences

### Use-Case 1: Operator creates a rental and sends it to signing

STEP 1: OperatorRoutes → RentalCreateComponent
  OPERATION: `loadComponent()` for `rentals/new`
  PURPOSE: Enter the wizard and instantiate the rental store graph provided on this component.
  SOURCE: `projects/operator/src/app/app.routes.ts`

STEP 2: RentalCreateComponent → RentalStep1Component
  OPERATION: render step 0
  PURPOSE: Ask the operator to identify the customer before anything else is composed.
  SOURCE: `projects/operator/src/app/rental-create/rental-create.component.ts`

STEP 3: CustomerSearchInputComponent → CustomerListStore
  OPERATION: `search(phone)`
  PURPOSE: Find an existing customer by phone number with debouncing and a minimum length.
  SOURCE: `projects/operator/src/app/rental-create/step1/customer-search-input.component.ts`

STEP 4: CustomerListStore → CustomersService
  OPERATION: `getAll(phone)`
  PURPOSE: Query the backend for matching customers.
  SOURCE: `projects/shared/src/core/state/customer-list.store.ts`

STEP 5: CustomerListStore → CustomerMapper
  OPERATION: `fromSearchResponse(response)`
  PURPOSE: Convert raw search responses into `Customer` domain objects.
  SOURCE: `projects/shared/src/core/state/customer-list.store.ts`

STEP 6: RentalStep1Component → RentalStore
  OPERATION: `setCustomer(customer, { hydrateNotes: true })`
  PURPOSE: Attach the chosen customer to the rental draft and load their notes.
  SOURCE: `projects/operator/src/app/rental-create/step1/rental-step1.component.ts`

STEP 7: RentalStore → CustomerFinanceStore
  OPERATION: `loadById(customerId)`
  PURPOSE: Fetch the customer balance that gates whether the rental may proceed.
  SOURCE: `projects/shared/src/core/state/rental.store.ts`

STEP 8: RentalStep1Component → RentalCreateComponent
  OPERATION: `customerSelected` output
  PURPOSE: Advance the wizard to step 2.
  SOURCE: `projects/operator/src/app/rental-create/step1/rental-step1.component.ts`

STEP 9: RentalEquipmentSectionComponent (create flow) → EquipmentSearchStore
  OPERATION: `search(query)`
  PURPOSE: Find equipment that is available for the requested period.
  SOURCE: `projects/operator/src/app/rental-create/step2/rental-equipment-section.component.ts`

STEP 10: EquipmentSearchStore → RentalsService
  OPERATION: `getAvailableEquipments(query)`
  PURPOSE: Ask the backend which units can still be rented.
  SOURCE: `projects/shared/src/core/state/equipment-search.store.ts`

STEP 11: RentalStep2Component → RentalStore
  OPERATION: `addEquipmentItem(item)`
  PURPOSE: Add the selected unit to the draft composition.
  SOURCE: `projects/operator/src/app/rental-create/step2/rental-step2.component.ts`

STEP 12: RentalStep2Component → RentalStore
  OPERATION: `save()`
  PURPOSE: Persist the draft as soon as the first unit is added, so the wizard has a rental id.
  SOURCE: `projects/operator/src/app/rental-create/step2/rental-step2.component.ts`

STEP 13: RentalStore → RentalsService
  OPERATION: `initDraft(request)` then `updateRental(id, request)`; only `updateRental` once the draft has an id
  PURPOSE: Create the DRAFT rental on the backend and store its composition.
  SOURCE: `projects/shared/src/core/state/rental.store.ts`

STEP 14: RentalStep2Component → Location
  OPERATION: `replaceState('/rentals/{id}/edit')`
  PURPOSE: Turn the create URL into an edit URL so a reload resumes the same draft.
  SOURCE: `projects/operator/src/app/rental-create/step2/rental-step2.component.ts`

STEP 15: RentalCostCalculationStore → TariffStore
  OPERATION: `calculateCost(request)`
  PURPOSE: Recompute the live estimate after the composition or duration changes (300 ms debounce).
  SOURCE: `projects/shared/src/core/state/rental-cost-calculation.store.ts`

STEP 16: TariffStore → TariffsService
  OPERATION: cost calculation endpoint
  PURPOSE: Have the backend price the current composition.
  SOURCE: `projects/shared/src/core/state/tariff.store.ts`

STEP 17: RentalCostCalculationStore → CostCalculationMapper
  OPERATION: `fromState(draft, specialTariffId)` then `fromResponse(response)`
  PURPOSE: Build the request (stamping the simulated clock when time travel is on) and parse the estimate.
  SOURCE: `projects/shared/src/core/state/rental-cost-calculation.store.ts`

STEP 18: RentalValidationStore → RentalCostFooterComponent
  OPERATION: `canProceed()` / `balanceShortfall()`
  PURPOSE: Enable or block the primary action based on the projected balance.
  SOURCE: `projects/shared/src/core/state/rental-validation.store.ts`

STEP 19: RentalStep2Component → TopUpDialogComponent
  OPERATION: `MatDialog.open(...)` when the balance is short
  PURPOSE: Record a deposit so the rental can proceed.
  SOURCE: `projects/operator/src/app/rental-create/step2/rental-step2.component.ts`

STEP 20: TopUpDialogComponent → CustomerFinanceStore
  OPERATION: `recordDeposit(write, pointSlug)`
  PURPOSE: Credit the customer account through the finance API.
  SOURCE: `projects/shared/src/shared/components/top-up-dialog/top-up-dialog.component.ts`

STEP 21: RentalStep2Component → RentalStore
  OPERATION: `proceedToSigning()`
  PURPOSE: Move the rental from DRAFT to AWAITING_SIGNATURE.
  SOURCE: `projects/operator/src/app/rental-create/step2/rental-step2.component.ts`

STEP 22: RentalStep2Component → Router
  OPERATION: `navigate(['/rentals', id, 'agreement'], { state: { version } })`
  PURPOSE: Hand off to the signing screen, carrying the optimistic-locking version.
  SOURCE: `projects/operator/src/app/rental-create/step2/rental-step2.component.ts`

STEP 23: RentalAgreementComponent → AgreementSigningStore
  OPERATION: `loadRentalAgreement(rentalId)`
  PURPOSE: Fetch the rendered agreement text for this rental.
  SOURCE: `projects/operator/src/app/rental-agreement/rental-agreement.component.ts`

STEP 24: RentalAgreementComponent → SignaturePadComponent
  OPERATION: read the captured PNG data URL
  PURPOSE: Obtain the customer signature image.
  SOURCE: `projects/operator/src/app/rental-agreement/rental-agreement.component.ts`

STEP 25: RentalAgreementComponent → AgreementSigningStore
  OPERATION: `sign(rentalId, signaturePng, rentalVersion)`
  PURPOSE: Submit the signature and activate the rental.
  SOURCE: `projects/operator/src/app/rental-agreement/rental-agreement.component.ts`

STEP 26: AgreementSigningStore → AgreementsService
  OPERATION: sign endpoint
  PURPOSE: Persist the signature; the backend transitions the rental to ACTIVE.
  SOURCE: `projects/shared/src/core/state/agreement-signing.store.ts`

STEP 27: RentalAgreementComponent → Router
  OPERATION: `navigate(['/rentals', id])`
  PURPOSE: Land the operator on the active rental detail screen.
  SOURCE: `projects/operator/src/app/rental-agreement/rental-agreement.component.ts`

### Use-Case 2: Operator returns equipment by scanning its QR code

STEP 1: OperatorRoutes → ReturnComponent
  OPERATION: `loadComponent()` for `return`
  PURPOSE: Open the return entry point from the bottom navigation.
  SOURCE: `projects/operator/src/app/app.routes.ts`

STEP 2: HomeReturnTabComponent → QrScanDialogComponent
  OPERATION: `MatDialog.open(...)` on the scan button
  PURPOSE: Start the camera when the operator taps "Scan equipment QR".
  SOURCE: `projects/operator/src/app/return/home-return-tab.component.ts`

STEP 3: QrScanDialogComponent → QrScannerComponent
  OPERATION: render and start detection
  PURPOSE: Acquire the camera stream and decode frames.
  SOURCE: `projects/shared/src/shared/components/qr-scanner/qr-scan-dialog.component.ts`

STEP 4: QrScannerComponent → BarcodeScannerService
  OPERATION: `createDetector()` then `detect(frame)`
  PURPOSE: Decode the equipment UID from the video frame.
  SOURCE: `projects/shared/src/shared/components/qr-scanner/qr-scanner.component.ts`

STEP 5: HomeReturnTabComponent → RentalLookupStore
  OPERATION: `lookup(uid, currentSlug)`
  PURPOSE: Find the active rental that currently holds the scanned unit.
  SOURCE: `projects/operator/src/app/return/home-return-tab.component.ts`

STEP 6: RentalLookupStore → RentalsService
  OPERATION: `getRentals({ status: ACTIVE, equipmentUid, pointSlug })`
  PURPOSE: Resolve the UID to a rental id, or report not found.
  SOURCE: `projects/shared/src/core/state/rental-lookup.store.ts`

STEP 7: HomeReturnTabComponent → Router
  OPERATION: `navigate(['/rentals', id], { queryParams: { selectUid } })`
  PURPOSE: Open the rental with the scanned unit preselected.
  SOURCE: `projects/operator/src/app/return/home-return-tab.component.ts`

STEP 8: RentalDetailComponent → RentalStore
  OPERATION: `loadDetail(id)`
  PURPOSE: Load the rental aggregate for the detail screen.
  SOURCE: `projects/operator/src/app/rental-detail/rental-detail.component.ts`

STEP 9: RentalStore → BatchRentalPropertyStore
  OPERATION: `fetch$({ customerId, equipmentIds })`
  PURPOSE: Resolve the customer and every equipment unit of the rental in one batch.
  SOURCE: `projects/shared/src/core/state/rental.store.ts`

STEP 10: RentalStore → RentalDashboardMapper
  OPERATION: `toDetailState(rental, customer, equipmentItems)`
  PURPOSE: Build the detail state consumed by every section of the screen.
  SOURCE: `projects/shared/src/core/state/rental.store.ts`

STEP 11: RentalDetailComponent → RentalStore
  OPERATION: `selectEquipmentItem(id)` for the `selectUid` query parameter
  PURPOSE: Preselect the scanned unit for return.
  SOURCE: `projects/operator/src/app/rental-detail/rental-detail.component.ts`

STEP 12: RentalActionButtonsComponent → RentalDetailComponent
  OPERATION: `returnRequested` output
  PURPOSE: Switch the screen into return mode.
  SOURCE: `projects/operator/src/app/rental-detail/rental-action-buttons.component.ts`

STEP 13: ReturnEquipmentScreenComponent → ReturnEquipmentCostStore
  OPERATION: live estimate over the selected items
  PURPOSE: Show what the return will cost before anything is committed.
  SOURCE: `projects/operator/src/app/rental-detail/return-equipment-screen/return-equipment-screen.component.ts`

STEP 14: ReturnEquipmentCostStore → FinanceService
  OPERATION: `getTransactionHistory(sourceType: RENTAL)`
  PURPOSE: Determine the amount currently held against the rental.
  SOURCE: `projects/shared/src/core/state/return-equipment-cost.store.ts`

STEP 15: ReturnEquipmentScreenComponent → ReturnEquipmentCostStore
  OPERATION: `enterQuoteMode()` then `createQuote()`
  PURPOSE: Freeze the price server-side so the settlement cannot drift while the operator confirms.
  SOURCE: `projects/operator/src/app/rental-detail/return-equipment-screen/return-equipment-screen.component.ts`

STEP 16: ReturnEquipmentCostStore → TariffStore
  OPERATION: `createQuote(request)`
  PURPOSE: Obtain a quote id with an expiry from the backend.
  SOURCE: `projects/shared/src/core/state/return-equipment-cost.store.ts`

STEP 17: ReturnSettlementSummaryComponent → ReturnEquipmentCostStore
  OPERATION: `settlement()` / `heldAmount()`
  PURPOSE: Present the refund or additional charge implied by the quote.
  SOURCE: `projects/operator/src/app/rental-detail/return-equipment-screen/return-settlement-summary.component.ts`

STEP 18: ReturnEquipmentScreenComponent → RentalStore
  OPERATION: `confirmReturn(quoteId)`
  PURPOSE: Commit the return against the frozen quote.
  SOURCE: `projects/operator/src/app/rental-detail/return-equipment-screen/return-equipment-screen.component.ts`

STEP 19: RentalStore → RentalsService
  OPERATION: confirm-return endpoint with `SUPPRESS_ERROR_NOTIFICATION`
  PURPOSE: Settle the rental while letting the screen handle quote-specific errors itself.
  SOURCE: `projects/shared/src/core/state/rental.store.ts`

STEP 20: ReturnEquipmentScreenComponent → ReturnEquipmentCostStore
  OPERATION: `createQuote()` again on `TARIFF_QUOTE_EXPIRED` / `TARIFF_QUOTE_NOT_FOUND` / `RENTAL_QUOTE_MISMATCH`
  PURPOSE: Re-quote and let the operator confirm the refreshed settlement.
  SOURCE: `projects/operator/src/app/rental-detail/return-equipment-screen/return-equipment-screen.component.ts`

STEP 21: ReturnEquipmentScreenComponent → RentalDetailRefreshFacade
  OPERATION: `refreshAll(rentalId)`
  PURPOSE: Reload rental, transactions, balance and damage reports after the settlement.
  SOURCE: `projects/operator/src/app/rental-detail/return-equipment-screen/return-equipment-screen.component.ts`

STEP 22: RentalDetailRefreshFacade → RentalStore
  OPERATION: `loadDetail$(id, { silent: true })`
  PURPOSE: Refresh the aggregate without flashing the loading state.
  SOURCE: `projects/shared/src/core/state/rental-detail-refresh.facade.ts`

---

## Communication Channels

- CHANNEL_TYPE: HTTP
  ENDPOINT/EXCHANGE/TOPIC: `{environment.apiUrl}` + every path in the OpenAPI spec, reached through the generated services (one service per backend tag, listed under "Generated API clients")
  SOURCE: `projects/shared/src/core/api/generated/services/`, base path from `provideDefaultClient({ basePath: environment.apiUrl })`
  NOTES: The only sanctioned API transport. `DefaultBaseInterceptor` prefixes the base path; `apiAuthInterceptor` adds the bearer token (admin, operator, platform); `pointInterceptor` adds `X-Point-Slug` (operator only, skipped with `SKIP_POINT_SCOPE`); `acceptLanguageInterceptor` adds `Accept-Language`; `errorInterceptor` parses and toasts failures.

- CHANNEL_TYPE: HTTP
  ENDPOINT/EXCHANGE/TOPIC: `{environment.apiUrl}/actuator/health`, `{environment.apiUrl}/actuator/info`
  SOURCE: `projects/shared/src/core/health/health.service.ts`
  NOTES: Direct `HttpClient` call — these endpoints are outside the OpenAPI spec. Polled on `environment.healthPollIntervalMs` (300000 ms) by `HealthPollerService` in all four apps.

- CHANNEL_TYPE: HTTP
  ENDPOINT/EXCHANGE/TOPIC: `GET {environment.apiUrl}/api/{resourcePath}` for catalogue spreadsheet templates and exports
  SOURCE: `projects/admin/src/app/catalog-file/catalog-file-download.service.ts`
  NOTES: Direct `HttpClient` blob download, because the file name comes from the response headers. Import uses the generated services in `DRY_RUN` and then `COMMIT` mode.

- CHANNEL_TYPE: HTTP
  ENDPOINT/EXCHANGE/TOPIC: `{environment.apiUrl}/api/platform/clients/{slug}/restore-runs`, `/{runId}/steps/{step}/complete`, `/{runId}/finish`
  SOURCE: `projects/shared/src/core/api/restore-run/restore-run.service.ts`
  NOTES: Direct `HttpClient` calls although `ClientsService` also contains generated restore-run methods.

- CHANNEL_TYPE: HTTP
  ENDPOINT/EXCHANGE/TOPIC: agreement PDF download and preview (binary `application/pdf` responses)
  SOURCE: `projects/shared/src/core/state/rental-signature.store.ts`, `projects/shared/src/core/state/agreement-template.store.ts`
  NOTES: Blob responses; the preview dialog wraps the blob in an object URL and revokes it on close.

- CHANNEL_TYPE: HTTP
  ENDPOINT/EXCHANGE/TOPIC: OIDC authorization, token and end-session endpoints derived from `environment.apiUrl`
  SOURCE: `projects/shared/src/core/auth/auth.config.ts`
  NOTES: Handled entirely by `angular-auth-oidc-client`; client ids `bike-rental-admin`, `bike-rental-operator` and `bike-rental-platform`. The gateway performs no authentication.

- CHANNEL_TYPE: Webhook
  ENDPOINT/EXCHANGE/TOPIC: `{environment.apiUrl}/api/dev/time` (Server-Sent Events stream)
  SOURCE: `projects/shared/src/core/state/time-travel.store.ts`, `projects/shared/src/core/api/event-source/sse-provider.service.ts`
  NOTES: One-way server push of the simulated clock. Subscribed only when `TIME_TRAVEL_STORE_TOKEN` resolves to a store, which happens only when `environment.timeTravelEnabled` is true (false in every checked-in environment). Torn down through `DestroyRef`.

- CHANNEL_TYPE: HTTP
  ENDPOINT/EXCHANGE/TOPIC: `POST https://api.github.com/repos/JenkaBY/bike-rental/dispatches` with `event_type: ui-image-published`
  SOURCE: `.github/workflows/build-and-deploy.yml` (`notify-server` job)
  NOTES: Build-time only, not a runtime channel. Tells the production host that a new UI image tag was pushed to GHCR.

- CHANNEL_TYPE: HTTP
  ENDPOINT/EXCHANGE/TOPIC: dev-server proxy `/admin` → `http://localhost:4201`, `/operator` → `http://localhost:4202`, `/platform` → `http://localhost:4203`; `/{slug}/admin` and `/{slug}/operator` are rewritten to `/admin` and `/operator`
  SOURCE: `proxy.conf.json`, `proxy.admin.conf.json`, `proxy.operator.conf.json`
  NOTES: Local development only — puts the dev servers under one origin and serves business-slug URLs.

---

## Dependency Registration and Wiring

DI_CONTAINER: Angular standalone injector hierarchy (environment injector per SPA, element injector per component). No NgModules anywhere.

REGISTRATION_FILE: `projects/gateway/src/app/app.config.ts`

- lifetime/scope: environment (application root)
  abstraction: routing, HTTP pipeline, locale, brand, API base path, health polling
  concrete implementation: `provideRouter(routes)`, `provideHttpClient(withInterceptors([...]))`, `provideDefaultClient(...)`, `HealthPollerService`

```typescript
provideHttpClient(withInterceptors([acceptLanguageInterceptor, errorInterceptor])),
provideAppInitializer(() => { inject(HealthPollerService); registerLocaleData(localeRu, 'ru'); return Promise.resolve(); }),
{ provide: LOCALE_ID, useValue: environment.defaultLocale },
{ provide: APP_BRAND, useValue: environment.brand ?? BRAND },
provideDefaultClient({ basePath: environment.apiUrl }),
```

REGISTRATION_FILE: `projects/admin/src/app/app.config.ts`

- lifetime/scope: environment (application root)
  abstraction: routing with component input binding, authenticated HTTP pipeline, OIDC, Material date adapter, startup lookups and currency, locale, brand, `ALWAYS_CHOOSE_MONEY_POINT`, API base path, optional time-travel store, SSE provider
  concrete implementation: `provideRouter(routes, withComponentInputBinding())`, `provideOidcAuth('bike-rental-admin')`, `importProvidersFrom(MatNativeDateModule)`, `provideCompactFormFields()`, `LookupInitializerFacade`, `BusinessCurrencyStore`, `TimeTravelStore`, `SseService`

```typescript
withInterceptors([acceptLanguageInterceptor, apiAuthInterceptor, errorInterceptor]),
provideOidcAuth('bike-rental-admin'),
{ provide: ALWAYS_CHOOSE_MONEY_POINT, useValue: true },
provideDefaultClient({ basePath: environment.apiUrl }),
{ provide: SSE_PROVIDER, useClass: SseService },
```

REGISTRATION_FILE: `projects/operator/src/app/app.config.ts`

- lifetime/scope: environment (application root)
  abstraction: same as admin without `ALWAYS_CHOOSE_MONEY_POINT`, plus the rental-point header, the service worker and the PWA update driver; startup also loads the special tariff id and the operator's points
  concrete implementation: `provideOidcAuth('bike-rental-operator')`, `pointInterceptor`, `provideServiceWorker(...)`, `PwaUpdateService`, `CurrentPointStore`

```typescript
withInterceptors([acceptLanguageInterceptor, pointInterceptor, apiAuthInterceptor, errorInterceptor]),
provideOidcAuth('bike-rental-operator'),
provideServiceWorker('ngsw-worker.js', {
  enabled: !isDevMode(), registrationStrategy: 'registerWhenStable:30000',
}),
```

REGISTRATION_FILE: `projects/platform/src/app/app.config.ts`

- lifetime/scope: environment (application root)
  abstraction: routing with component input binding, authenticated HTTP pipeline, OIDC, locale, brand, API base path; time travel switched off; no startup lookups
  concrete implementation: `provideOidcAuth('bike-rental-platform')`, `HealthPollerService`, `AuthService.checkAuth()`

```typescript
withInterceptors([acceptLanguageInterceptor, apiAuthInterceptor, errorInterceptor]),
provideOidcAuth('bike-rental-platform'),
provideDefaultClient({ basePath: environment.apiUrl }),
{ provide: TIME_TRAVEL_STORE_TOKEN, useValue: null },
```

REGISTRATION_FILE: `projects/platform/src/app/registration/client-registration.component.ts`

- lifetime/scope: component
  abstraction: `GeoService` for signed-out visitors
  concrete implementation: `PublicGeoService`

```typescript
{ provide: GeoService, useExisting: PublicGeoService },
```

REGISTRATION_FILE: `projects/platform/src/app/settings/platform-settings-page.component.ts` and `projects/admin/src/app/business/business-page.component.ts`

- lifetime/scope: component
  abstraction: `SETTING_EDIT_STORE` — the store behind the shared `SettingValueDialogComponent`
  concrete implementation: `PlatformSettingsStore` in platform, `BusinessSettingsStore` in admin

```typescript
{ provide: SETTING_EDIT_STORE, useExisting: PlatformSettingsStore },
{ provide: SETTING_EDIT_STORE, useExisting: BusinessSettingsStore },
```

REGISTRATION_FILE: `projects/shared/src/core/api/generated/providers.ts`

- lifetime/scope: environment
  abstraction: generated-client base path and interceptor chain
  concrete implementation: `BASE_PATH_DEFAULT` value plus `DefaultBaseInterceptor` as a multi `HTTP_INTERCEPTORS` entry

```typescript
{ provide: BASE_PATH_DEFAULT, useValue: config.basePath },
{ provide: HTTP_INTERCEPTORS, useClass: DefaultBaseInterceptor, multi: true },
```

REGISTRATION_FILE: `projects/operator/src/app/rental-create/rental-create.component.ts`

- lifetime/scope: component (destroyed with the wizard)
  abstraction: the rental store graph shared by both steps and every descendant
  concrete implementation: `RentalStore` (also aliased to `RENTAL_STORE_TOKEN`), `RentalValidationStore` (also `RENTAL_VALIDATION_STORE_FOR_DELEGATION`), `RentalCostCalculationStore`, `RentalTransactionsStore`, `CustomerFinanceStore`, `BatchRentalPropertyStore`, `RentalDetailRefreshFacade`

```typescript
{ provide: RENTAL_STORE_TOKEN, useExisting: RentalStore },
{ provide: RENTAL_VALIDATION_STORE_FOR_DELEGATION, useExisting: RentalValidationStore },
```

REGISTRATION_FILE: `projects/operator/src/app/rental-detail/rental-detail.component.ts`

- lifetime/scope: component
  abstraction: the rental store graph for the detail and return flows
  concrete implementation: `RentalStore`, `CustomerFinanceStore`, `BatchRentalPropertyStore`, `RentalCostCalculationStore`, `RentalTransactionsStore`, `RentalDetailRefreshFacade`, `RentalSignatureStore`, `DamageReportStore`, `RENTAL_STORE_TOKEN`

REGISTRATION_FILE: `projects/admin/src/app/rentals/rental-history.component.ts` and `rental-detail-page.component.ts`

- lifetime/scope: component
  abstraction: the admin rental store graph feeding the inline detail panel
  concrete implementation: `RentalSearchStore` (list page only), `RentalStore`, `BatchRentalPropertyStore`, `RentalCostCalculationStore`, `CustomerFinanceStore`, `RentalTransactionsStore`, `RentalSignatureStore`, `DamageReportStore`

REGISTRATION_FILE: `projects/admin/src/app/analytics/analytics-page.component.ts`

- lifetime/scope: component
  abstraction: `REVENUE_REPORT_SOURCES` — the pluggable revenue report list
  concrete implementation: `OperatorRevenueSource`, `EquipmentTypeRevenueSource`, `EquipmentUnitRevenueSource`, `PointRevenueSource`

```typescript
provide: REVENUE_REPORT_SOURCES,
useFactory: () => [
  inject(OperatorRevenueSource), inject(EquipmentTypeRevenueSource),
  inject(EquipmentUnitRevenueSource), inject(PointRevenueSource),
],
```

- lifetime/scope: component (other feature-scoped registrations)
  abstraction: one store instance per screen
  concrete implementation: `CustomerListStore` (customer list, rental filter, transaction filter, operator customer search), `TransactionSearchStore`, `TransactionDetailsStore`, `DamageReportStore` (admin history), `AgreementTemplateStore`, `AnalyticsRevenueStore`, `CustomerAnalyticsStore`, `CustomerEquipmentBreakdownStore`, `EquipmentUnitOptionsStore`, `RentalListStore` (operator dashboard), `EquipmentSearchStore`, `ReturnEquipmentCostStore`, `RentalPricingStore`, `DamageReportCreateStore`, `RentalLookupStore`, `CustomerStore` + `CustomerFormProvider` (inline create form), `PointAdminStore` and `UsageStore` (admin lists), every `Client*Store` of the platform details panels except the root `ClientRegistryStore`

- lifetime/scope: root (`providedIn: 'root'`)
  abstraction: cross-app singletons
  concrete implementation: `AuthService`, `UserStore`, `ProfileStore`, `EquipmentTypeStore`, `PricingTypeStore`, `EquipmentStore`, `TariffStore`, `ManagedUserStore`, `EquipmentUnitLabelStore`, `EquipmentScanResolverService`, `TimeStore`, `TimeTravelStore`, `CustomerRatingService`, `LookupInitializerFacade`, `ClientRegistryStore`, `PlatformManagerStore`, `CurrentPointStore`, `OperatingScopeStore`, `OwnBusinessStore`, `BusinessCurrencyStore`, `FinanceReceiptStore`, `GeoLocationLookupStore`, `AccountNameResolver`, `CustomerNameResolver`, the four revenue sources, `CostCalculationMapper`, `ErrorMessageResolver`, `NotificationService`, `ErrorService`, `HealthService`, `HealthPollerService`, `SseService`, `LocaleRedirectService`, `PwaUpdateService`

---

## Configuration and Secrets

- SOURCE_TYPE: Build-time environment file (swapped by `fileReplacements`)
  KEYS: `production`, `appVersion`, `apiUrl`, `healthPollIntervalMs`, `defaultLocale`, `brand`, `timeTravelEnabled`
  SENSITIVE: NO
  LOCATION: `projects/shared/src/environments/environment.ts` (dev: `http://localhost:8080`, `defaultLocale: 'ru'`), `environment.lan.ts` (hardcoded LAN IP), `environment.dev.ts` (GitHub Pages; API address injected at build time) and `environment.prod.ts` (API is `window.location.origin`), both with `defaultLocale: 'en'`

- SOURCE_TYPE: CI repository variable substituted into the environment file at build time
  KEYS: `BIKE_RENTAL_TEST_API` (pages target)
  SENSITIVE: NO (a host name; the build fails hard when it is missing)
  LOCATION: `.github/workflows/deploy-pages.yml`, step "Inject Bike Rental API host into pages"

- SOURCE_TYPE: CI secret
  KEYS: `PI_DEPLOY_TOKEN` (GitHub dispatch token), `GITHUB_TOKEN` (GHCR login)
  SENSITIVE: YES
  LOCATION: `.github/workflows/build-and-deploy.yml` (`notify-server` and `image` jobs); never present in any shipped bundle

- SOURCE_TYPE: Build-time version stamp
  KEYS: `BIKE_VERSION_PLACEHOLDER` (environment + `ngsw-config.json` `appData.version`), `BIKE_BUILD_TIME_PLACEHOLDER`
  SENSITIVE: NO
  LOCATION: `.github/workflows/build-and-deploy.yml` step "Stamp build version"; readable at runtime from `environment.appVersion` and from the deployed `ngsw.json` `appData`

- SOURCE_TYPE: Angular workspace configuration
  KEYS: per-project `build.options` (`browser`, `polyfills`, `assets`, `styles`, `serviceWorker`, `baseHref`, `localize`), `i18n.sourceLocale` / `i18n.locales`, budgets, `fileReplacements`
  SENSITIVE: NO
  LOCATION: `angular.json` (base hrefs `/`, `/admin/`, `/operator/`, `/platform/`; locales `en` + `ru`; service worker only on operator)

- SOURCE_TYPE: TypeScript path aliases
  KEYS: `@bikerental/shared`, `@api-models`, `@ui-models`, `@store.*`
  SENSITIVE: NO
  LOCATION: `tsconfig.json` (`@store.*` is library-internal and blocked by lint outside `projects/shared`)

- SOURCE_TYPE: OpenAPI generator configuration
  KEYS: `input` (`http://localhost:8080/v3/api-docs/all`), `output`, `dateType: 'string'`, `enumStyle: 'enum'`, `generateServices: true`
  SENSITIVE: NO
  LOCATION: `projects/shared/config/openapi.config.ts`

- SOURCE_TYPE: Service worker configuration
  KEYS: `index`, `appData.version`, `appData.buildTime`, `assetGroups` (`app` prefetch, `assets` lazy including `/zxing/**`), `navigationUrls`, `navigationRequestStrategy: 'freshness'`, `applicationMaxAge: '1d'`
  SENSITIVE: NO
  LOCATION: `projects/operator/ngsw-config.json`

- SOURCE_TYPE: PWA manifest
  KEYS: `name`, `short_name`, `start_url`, `scope`, `display`, `orientation`, `theme_color`, `icons`
  SENSITIVE: NO
  LOCATION: `projects/operator/public/manifest.webmanifest`

- SOURCE_TYPE: Dev-server proxy
  KEYS: `/admin`, `/operator`, `/platform` targets; slug rewrites
  SENSITIVE: NO
  LOCATION: `proxy.conf.json`, `proxy.admin.conf.json`, `proxy.operator.conf.json`

- SOURCE_TYPE: Container routing
  KEYS: `CONTAINER_APPS` (`admin`, `operator`, `platform`), `ROOT_APP` (`gateway`), `DEFAULT_LOCALE_SEGMENT` (`en`)
  SENSITIVE: NO
  LOCATION: `scripts/apps.mjs`, consumed by `scripts/gen-ui-config.mjs` to emit `docker/Caddyfile.generated`

- SOURCE_TYPE: Browser-held session data
  KEYS: OIDC tokens and well-known configuration, return URL, session end reason (`sessionStorage`); user settings (`localStorage`); `bikerental_locale` (cookie)
  SENSITIVE: YES (access/refresh tokens)
  LOCATION: `projects/shared/src/core/auth/auth.config.ts`, `projects/shared/src/core/auth/auth.service.ts`, `projects/shared/src/core/auth/session-end-reason.store.ts`, `projects/shared/src/core/state/user.store.ts`, `projects/shared/src/shared/utils/tenant-base.ts`

---

## Persistence and Data Access

DATABASE: NONE — this workspace is a browser client only. All durable state lives in the Spring Boot backend behind `environment.apiUrl`.

DATA_ACCESS: Three enforced layers.

1. `projects/shared/src/core/api/generated/` — `ng-openapi`-generated services and raw `*Request` / `*Response` interfaces. Consumed only by stores, mappers and wrapper services; never imported by a component.
2. `projects/shared/src/core/mappers/` — static `fromResponse()` / `toRequest()` converters; `CostCalculationMapper` is the single injectable one because it must read the simulated clock.
3. `projects/shared/src/core/models/` — UI domain interfaces; the only types components and dialogs import.
   Signal stores in `projects/shared/src/core/state/` sit above all three and are the component-facing API.

MIGRATIONS_PATH: NONE

REPOSITORY_PATTERN: NO — generated service classes are injected directly into stores, and the stores play the repository/facade role. The one swappable data-source interface is `PointLedgerReader` (`POINT_LEDGER_READER` token, default `HttpPointLedgerReader`). Hand-written HTTP calls: `HealthService`, `CatalogFileDownloadService`, `RestoreRunService`.

CLIENT_SIDE_STORAGE:

- `localStorage` key from `settingsStorageKey()` — cached user preferences, read on boot and rewritten on change (`UserStore`), wrapped in try/catch.
- Cookie `bikerental_locale` — chosen locale, written by `projects/shared/src/shared/utils/tenant-base.ts`.
- `sessionStorage` — return URL and session end reason under app-scoped keys; OIDC tokens and discovery document, owned by `angular-auth-oidc-client`; `provideOidcAuth` purges stale well-known entries before configuring.
- Service-worker caches (`ngsw:*`) — operator app shell and assets; wiped by the CI kill switch when a bad build must be recalled.
- In-memory caches — `EquipmentUnitLabelStore` (id → label), `EquipmentTypeStore` / `PricingTypeStore` / `TariffStore` lookup caches warmed at startup.

---

## Patterns and Architecture Notes

- PATTERN: Three-layer data pipeline (generated client → mapper → domain model)
  EVIDENCE: `core/api/generated/` is lint- and coverage-excluded and imported only by `core/mappers/`, `core/state/` and the wrapper services in `core/api/`; components import from `core/models/`.
  SNIPPET: NONE

- PATTERN: Class-based signal store with a private writable state and public computed projections
  EVIDENCE: Every file in `core/state/` follows `private readonly _state = signal<T>(…)` plus `readonly x = computed(...)`.
  SNIPPET:

```typescript
private readonly _state = signal<RentalState>(initialRentalState);
readonly customer = computed(() => this._state().customer);
readonly isDraft = computed(() => this.status() === RentalStatus.DRAFT);
```

- PATTERN: Store scoping by DI level — global lookups at root, feature aggregates on the parent page component
  EVIDENCE: `EquipmentTypeStore` / `TariffStore` are `providedIn: 'root'`; `RentalStore` is a bare `@Injectable()` provided on `RentalCreateComponent`, `RentalDetailComponent`, `RentalAgreementComponent` and the two admin rental pages, so sibling sections share exactly one instance and it dies with the screen.
  SNIPPET: NONE

- PATTERN: Interface token for store delegation across unrelated components
  EVIDENCE: `RENTAL_STORE_TOKEN` (`useExisting: RentalStore`) lets `RentalCustomerPanelComponent` be reused by the create, detail and return screens without importing the concrete store; `RENTAL_VALIDATION_STORE_FOR_DELEGATION` breaks the `RentalStore` ↔ `RentalValidationStore` cycle via a lazy optional injection.
  SNIPPET:

```typescript
{ provide: RENTAL_STORE_TOKEN, useExisting: RentalStore },
{ provide: RENTAL_VALIDATION_STORE_FOR_DELEGATION, useExisting: RentalValidationStore },
```

- PATTERN: Derived-only store for cross-store invariants
  EVIDENCE: `RentalValidationStore` owns no state — it composes `RentalStore`, `RentalCostCalculationStore` and `CustomerFinanceStore` into `projectedBalance`, `isBalanceSufficient`, `balanceShortfall` and `canProceed`.
  SNIPPET: NONE

- PATTERN: Refresh facade as the single post-mutation reload path
  EVIDENCE: `RentalDetailRefreshFacade.refreshAll()` / `refreshFinancials()` is called by nine components instead of each one reloading its own stores.
  SNIPPET: NONE

- PATTERN: Pluggable report sources behind an array token
  EVIDENCE: `REVENUE_REPORT_SOURCES` is an array token; `AnalyticsRevenueStore` is source-agnostic and each source declares its own metric keys, labels and scope requirement.
  SNIPPET: NONE

- PATTERN: Debounced `rxResource` for every search surface
  EVIDENCE: `CustomerListStore` (digits only, minimum length 4, 300 ms), `EquipmentSearchStore` (minimum length 2, 300 ms), `RentalCostCalculationStore` (300 ms timer before re-pricing).
  SNIPPET: NONE

- PATTERN: Quote-based settlement to prevent price drift
  EVIDENCE: The return flow estimates live, then calls `createQuote()` and confirms against the returned `quoteId`, handling `TARIFF_QUOTE_EXPIRED`, `TARIFF_QUOTE_NOT_FOUND`, `RENTAL_QUOTE_MISMATCH` and `TARIFF_QUOTE_ALREADY_CONSUMED` explicitly.
  SNIPPET: NONE

- PATTERN: Global error toast with an explicit opt-out for local handling
  EVIDENCE: `errorInterceptor` toasts every failure; any caller that renders the error itself sends the request with `suppressErrorNotification()` to avoid a double notification.
  SNIPPET:

```typescript
return this.api.confirmReturn(id, request, { context: suppressErrorNotification() });
```

- PATTERN: Backend validation errors bound onto form controls
  EVIDENCE: `applyServerErrors(form, apiError)` sets a `server` error per matching control and returns unmatched messages for a summary; used by the user dialogs, the damage sheet and the change-price sheet.
  SNIPPET: NONE

- PATTERN: Smart/dumb split with signal inputs and outputs
  EVIDENCE: Page components own DI and store orchestration; presentational components declare only `input()`/`output()` and `OnPush`. No `@Input`/`@Output` decorators and no constructor injection anywhere.
  SNIPPET: NONE

- PATTERN: URL as the source of truth for screen state
  EVIDENCE: `withComponentInputBinding()` is enabled in admin, operator and platform; tab, filter, paging, sort, selected id and `selectUid` are all mirrored into query parameters with `replaceUrl`.
  SNIPPET: NONE

- PATTERN: Deployed-path abstraction instead of hand-built URLs
  EVIDENCE: `DeployedPath` derives origin/prefix/app/locale/route from `document.baseURI`, because the deployment prefix differs between GitHub Pages and the production host; `localeSegment()` owns the locale-code→segment map.
  SNIPPET:

```typescript
DeployedPath.fromBase(document.baseURI).withApp(app).withLocale(locale).toString();
```

- PATTERN: Lint-enforced import boundaries
  EVIDENCE: `no-restricted-imports` in `eslint.config.js` blocks deep `projects/shared/src/**` paths and the `@store.*` alias outside the library, and blocks the `@bikerental/shared` barrel _inside_ the library (self-import causes cyclic module init).
  SNIPPET: NONE

- PATTERN: Non-blocking application initializer
  EVIDENCE: `provideAppInitializer` starts health polling, registers the Russian locale data and runs `checkAuth()`; lookup loading is fired as a subscription rather than awaited, so the first paint is not gated on lookup data.
  SNIPPET: NONE

- PATTERN: One locale directory, merged XLF extraction
  EVIDENCE: `npm run i18n:extract` extracts per app into `projects/shared/src/locale/`, then `scripts/merge-xlf.mjs` de-duplicates trans-units into a single `messages.xlf`; `messages.ru.xlf` is hand-maintained.
  SNIPPET: NONE

- ANTI_PATTERN_NOTE: Error handling uses three inconsistent conventions across stores — a boolean `_error` signal (rental search, transaction search, damage report, transaction details), a typed `ApiError` signal (rental transactions, damage-report detail, analytics stores), and silent `EMPTY` / `of(null)` that relies on the interceptor toast (customer, equipment, tariff, pricing-type, equipment-type).
- ANTI_PATTERN_NOTE: Two distinct classes share the name `RentalEquipmentSectionComponent` and the selector `app-rental-equipment-section` (`rental-create/step2/` and `rental-detail/`); they are never imported together, so Angular does not complain.
- ANTI_PATTERN_NOTE: `DurationInputComponent` has no importer anywhere in the workspace.
- ANTI_PATTERN_NOTE: `IdentityService`, `LogoutButtonComponent`, `EquipmentStatusBadgeComponent` and `UnavailablePointLedgerReader` have no caller either.
- ANTI_PATTERN_NOTE: `RestoreRunService` calls `HttpClient` directly for endpoints that the generated `ClientsService` covers.
- ANTI_PATTERN_NOTE: `LookupInitializerFacade` ships `console.log` / `console.error` calls to production.
- ANTI_PATTERN_NOTE: `CustomerFinanceStore` sets a private `_balanceError` that is never exposed, so a failed balance load is invisible to the UI.
- ANTI_PATTERN_NOTE: `CustomerRatingService.getRating()` reads an in-memory map only and falls back to the maximum rating of 5.
- ANTI_PATTERN_NOTE: `core/models/lookup-config.model.ts` is not re-exported from `models/index.ts`; consumers import it by relative path.

---

## Security and Operational Considerations

AUTHN_AUTHZ:

- OIDC authorization-code flow via `angular-auth-oidc-client`, configured per SPA by `provideOidcAuth(clientId)` — `bike-rental-admin`, `bike-rental-operator` and `bike-rental-platform`. The gateway is unauthenticated by design; platform also has public routes `client/registration`, `password`, `link-invalid`, `signed-out` and `forbidden`.
- `apiAuthInterceptor` attaches the bearer token to API requests and performs a single refresh-and-replay on 401; requests may opt out with `SKIP_AUTH_RETRY`.
- Route authorization is guard-based: `authGuard` (session), `mustChangePasswordGuard` (forced rotation), then `adminGuard` / `operatorGuard` / `platformManagerGuard` on the layout route; `customerProfileGuard` protects the shared customer profile. Rejections land on `/forbidden`.
- Roles and the `mustChangePassword` flag are read from access-token claims by `readAccessTokenClaims`; this is client-side gating only — the backend remains the authority.
- Password policy (length 8–20, letters + digits, confirmation match) is enforced by `passwordPolicyValidator` / `passwordsMatchValidator` in both the forced-change screen and profile security.

KNOWN_RISKS:

- OIDC tokens live in `sessionStorage`, so any XSS in a shipped bundle can read them; the single mitigation in this repo is the absence of `innerHTML` sinks outside the sanitized agreement PDF iframe.
- `AgreementPdfPreviewDialogComponent` calls `bypassSecurityTrustResourceUrl` on a blob URL; safe only while the blob is one the backend just returned.
- `environment.lan.ts` hardcodes a private LAN IP and is checked in.
- The GitHub Pages demo is built against a real API host taken from a repository variable.
- Role checks are visual; a user who alters client state can reach admin views but cannot bypass backend authorization.
- The operator service worker can pin clients to a stale build; the kill switch (`docs/pwa.md`) is the only fleet-wide recovery path.

OBSERVABILITY:

- Backend health and version are polled every 5 minutes by `HealthPollerService` and surfaced in the app layouts by `HealthIndicatorComponent` (status colour plus a tooltip listing components, server info and last check time).
- `ErrorService` retains the last parsed `ApiError` as a signal; `errorInterceptor` parses `traceId` / `correlationId` from RFC 7807 bodies for cross-referencing with backend logs.
- The running build is identifiable two ways: `environment.appVersion` is baked into the bundle (accurate even when a stale service worker is serving), and `appData` in the deployed `ngsw.json` describes the manifest.
- There is no analytics, RUM or remote error-reporting integration; there is no `LoggerService`.

DEPLOYMENT:

- Workflows, the two deployment targets, container routing and `verify:ngsw`: `docs/deployment.md`.
- Operator service worker, client version and the kill switch: `docs/pwa.md`.
- Dev servers and commands: `docs/development.md`.
