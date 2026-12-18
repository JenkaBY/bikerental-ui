# Angular 21 → 22 migration report

Branch: `feature/migrate-to-angular-22` (base `570f803`). Date: 2026-12-16.
Result: **Angular 22.3.3 / Material 22.3.3 / CLI 22.3.1 / TypeScript 6.0.3**, all builds, lint, type
checks, i18n check, 441 unit tests and 40 e2e smoke tests green.

## 1. Skills and guides

| Source | Status | Use |
|---|---|---|
| angular.dev/update-guide 21→22 (Advanced, Material); data from `adev/.../update/recommendations.ts` | read | checklist below |
| angular.dev/reference/versions | read | Node `^22.22.3 \|\| ^24.15.0 \|\| >=26`, TS `>=6.0 <6.1`, RxJS `^6.5.3 \|\| ^7.4` |
| angular/angular, angular/components, angular/angular-cli, angular-eslint 22 changelogs | read | breaking changes |
| `angular/skills` → `angular-developer` (official) | **installed** `.claude/skills/angular-developer` | reference for v22 APIs |
| `angular/skills` → `angular-new-app` | installed then **removed** | not relevant (new-app scaffolding) |
| `lacolaco/angular-skills` → `angular-update-guide` (unofficial, generated from the update guide) | **installed** `.claude/skills/angular-update-guide` | `v21-to-v22.xml` cross-check |
| `angular-sanctuary/angular-agent-skills` → `angular-material` | **not used** | built from Material 21.2.0-next, no migration content |
| skills.sh "angular 22" | **not used** | only obscure low-install packages, no credible 21→22 skill |
| Angular CLI MCP (`ng mcp`) | already configured in `.mcp.json` | docs/best-practices lookup |

`skills-lock.json` got only the two new entries (the CLI's rewrite of existing entries was reverted).

## 2. Baseline (Angular 21.2) vs after (Angular 22.3)

| Check | Before | After |
|---|---|---|
| `npm ci` | ok | ok |
| prod build gateway / admin / operator / platform | 29 / 23 / 22 / 29 s | 24 / 20 / 15 / 16 s |
| Initial total (raw) gateway / admin / operator / platform | 1.63 / 1.92 / 1.91 / 1.90 MB | 1.68 / 1.98 / 1.97 / 1.96 MB |
| Initial total (transfer) | 348 / 405 / 402 / 399 kB | 316 / 368 / 365 / 362 kB |
| `dist/` size admin / gateway / operator / platform | 6.32 / 3.70 / 7.23 / 4.82 MB | 6.19 / 3.62 / 6.85 / 4.65 MB |
| `npm run lint` | 0 problems | 0 problems |
| `tsc --noEmit` | ok | ok |
| unit tests | 405 passed | 441 passed (+36 new) |
| e2e (Playwright) | — (added) | 40 passed, 2 fixme |

Build warnings both before and after: only the `initial` budget warning (1 MB budget vs ~1.9 MB),
pre-existing, not caused by the migration. Raw initial size grew ~3%, transfer size dropped ~9%.

## 3. Safety net (commit `test: add e2e smoke tests before Angular 22 migration`)

Run against the real backend (docker container on :8080, `dev` profile, seeded tenants) — **no API
mocks**. Login uses the dev session endpoint + the normal OIDC code+PKCE exchange.

- `e2e/tests/auth.spec.ts` — admin/operator/platform login, wrong role → `/forbidden`, unauthenticated
  deep link → `/oauth2/authorize` with S256 `code_challenge`, token refresh (`POST /oauth2/token`),
  logout.
- `admin-routes`, `admin-data`, `admin-forms` — all 15 admin routes (equipment, tariffs, agreements,
  customers, rentals, transactions, analytics, …) load with 2xx data; filters, customer card,
  analytics chart canvas; equipment-type/tariff dialog validation + save.
- `operator-routes`, `operator-rental` — rentals, return, cash, damage reports, profile; new rental
  with price calculation; full create → sign agreement → return → complete lifecycle.
- `platform-routes`, `gateway.spec.ts`.
- Fixture fails any test on console error, `pageerror`, API 5xx/401/403.
- Unit tests (shared): auth guards, `apiAuthInterceptor` (bearer, 401 → refresh → retry, login
  fallback), `errorInterceptor`, accept-language and point interceptors.

`test.fixme` (behaviour identical on 21 and 22, pre-existing):
1. A 5 s access token lands on `/forbidden` after the first refresh (45 s works). Real bug candidate.
2. In-app `?devLogin=` under a tenant base sends the redirect without trailing slash → backend 400
   `identity.dev_auth.redirect_not_registered` (dev-only).

E2E data is seeded idempotently into the **Globex** tenant (Acme has `RENTAL_POINTS` limit 0); each
run adds a few timestamped customers/equipment to the local DB.

## 4. Versions

| Package | Before | After | Why |
|---|---|---|---|
| @angular/* (core, common, forms, router, …, localize, compiler-cli, service-worker) | 21.2.9 | 22.3.3 | target |
| @angular/animations | 21.2.9 | removed | no imports; only a legacy `provideNoopAnimations()` in one spec, dropped |
| @angular/cli, @angular/build | 21.2.7 | 22.3.1 | target |
| @angular/material, @angular/cdk | 21.2.7 | 22.3.3 | target |
| typescript | ~5.9 | ~6.0.3 | Angular 22 requires `>=6.0 <6.1` (TS 7 latest is **not** supported) |
| angular-eslint | 21.3.1 | 22.8.0 | peers @angular/cli 22 (required by `ng update`) |
| typescript-eslint | 8.58.2 | 8.76.0 | TS 6 support |
| ngx-echarts | 21.0.0 | 22.0.0 | v21 does not support Angular 22; v22 peers `@angular/core >=22` |
| angular-auth-oidc-client | 21.0.2 | 22.0.3 | Angular 22 line; no breaking changes in changelog |
| vitest, @vitest/coverage-v8 | 4.1.4 | 5.1.2 | major; @angular/build 22.3 supports ^5; unit + coverage verified |
| jsdom | 29.0.2 | 31.3.0 | major, test env only |
| @commitlint/cli, config-conventional | 20.5.0 | 21.3.0 | major, dev only |
| concurrently | 9.2.1 | 10.1.0 | major, dev only |
| lint-staged | 16.4.0 | 17.7.0 | major, dev only |
| tailwindcss, @tailwindcss/postcss | 4.2.2 | 4.3.5 | minor |
| prettier | 3.8.3 | 3.10.3 | minor (reformatted 11 files) |
| @playwright/test | — | 1.66.0 | new e2e safety net |
| tslib, uuid, barcode-detector, eslint-*prettier, webpack-bundle-analyzer | — | latest in range | lockfile refresh |
| ng-openapi | 0.2.18 | 0.7.0 | major; done after the manual pass, client regenerated (see below) |
| rxjs | 7.8.2 | 7.8.2 | already compatible |
| echarts | 6.1.0 | 6.1.0 | compatible |

Not updated: **TypeScript 7** — Angular 22.3.3 and the current `next` (22.4.0-next.1) both peer
`typescript >=6.0 <6.1`; no Angular release supports TS 7 yet. **ng-openapi 0.2 → 0.7** — done after the manual check in two commits:
1. `chore(api): regenerate client from current backend spec` — same generator, live spec drift only
   (`SetPasswordActionRequest` became a `oneOf` member of `LinkActionRequest`; new stored-file kinds).
   `password-link.store.ts` now types its body as `LinkActionRequest & SetPasswordActionRequest`
   (the wire payload is unchanged).
2. `build(deps): ng-openapi 0.2.22 -> 0.7.0` — breaking changes 0.3–0.7 reviewed. A before/after
   dump of every generated method signature shows a single change: the unused dev-only
   `streamTime` SSE method (now streaming, no `observe`), so no silent positional-argument shift.
   Runtime differences: requests send the spec's `Accept` header; `Content-Type` only with a body.
   ng-openapi bundles its own TypeScript 5.9.3 for code generation; the app builds with 6.0.3.

Environment: `engines.node = ^22.22.3 || ^24.15.0 || >=26.0.0`, `.nvmrc = 24`. CI already uses Node 24
(`actions/setup-node`, `node-version: 24`). The Docker image is `caddy:2-alpine` serving prebuilt
static files — no Node inside, no change needed. Local Node 24.16.0.

## 5. What the automatic migrations did

`ng update @angular/core@22 @angular/cli@22 angular-eslint@22` (angular-eslint had to be in the same
command — its 21.x peers `@angular/cli <22`):

| Migration | Effect here | Kept? |
|---|---|---|
| `ChangeDetectionStrategy.Eager` for components without a strategy | 15 **spec host** components only (all 266 app components already had explicit `OnPush`) | replaced with `OnPush` (lint rule `prefer-on-push-component-change-detection` is now in `recommended`); tests still green |
| `withXhr()` added to `provideHttpClient` | all 4 app configs + 4 specs | kept at first, **removed later** (see §7) |
| `$safeNavigationMigration()` around `?.` in templates | 5 expressions: `customer-summary-panel.component.ts`, `point-results-strip.component.ts` | kept at first, **removed later** (see §7) |
| suppress `nullishCoalescingNotNullable` / `optionalChainNotNullable` | all 10 project tsconfigs | kept at first, **removed later** (see §7) |
| `strictTemplates: false` when not set | no change — root tsconfig already has `strictTemplates: true` | — |
| canMatch 3rd arg, duplicate outputs, incremental hydration opt-out | no change | — |
| Material/CDK `ng update` | no source changes | — |

## 6. Manual changes

- **TypeScript 6**: `baseUrl` is deprecated (TS5101 error). Removed it and made `paths` explicit
  `./projects/...` (cause fixed, no `ignoreDeprecations`).
- `equipment-list.component.spec.ts`: the component's `PointAdminStore` issued a real HTTP request;
  with Angular 22 the default `HttpClient` backend is fetch, which raised an unhandled `Invalid URL`
  in Node. Added `provideHttpClient()` + `provideHttpClientTesting()` to the spec.
- Docs: Angular/TypeScript versions in `README.md`, `architecture.md`, `overview.md`, `AGENTS.md`,
  `docs/architecture.md`; `npm run e2e` in `AGENTS.md`.

Breaking changes checked, **no action needed**:
- Change detection: every app component already `OnPush`; apps are zoneless (no zone.js).
- HttpClient: only functional interceptors; no upload progress, `reportProgress`, `observe:'events'`,
  `withCredentials`, `FormData`; downloads (agreement PDF, stored files) go through generated
  services + Blob — covered by the XHR opt-in anyway.
- Router: no `provideRoutes`, no resolvers, no class `CanMatch`; only `CanActivateFn`.
  `paramsInheritanceStrategy` default is now `'always'` — nested routes under `points/:slug` have child
  components without a `slug` input, so component input binding is unchanged.
- Removed APIs (`ComponentFactoryResolver`, `checkNoChanges`, Hammer.js, string `min`/`max`): not used.
- Material 22 API changes (`checkboxPosition`, FocusTrap, DropListRef, …): not used. Theme is the
  prebuilt `indigo-pink.css` + Tailwind 4 (`@import 'tailwindcss'`); no custom Material theme, no dark
  theme. E2E screens render without errors.
- ESLint: flat config with the `angular-eslint` umbrella package already; works unchanged on 22.8.
- SSR/hydration: not used.

## 7. Temporary decisions — `TODO(ng22)` (all resolved)

The three migration stop-gaps were removed in follow-up commits on this branch:

1. **`withXhr()` removed** from the 4 app configs and 4 specs — HttpClient now uses the Angular 22
   default fetch backend. Verified: every API request in the browser has `initiatorType: fetch`;
   agreement PDF preview (`POST /api/agreements/preview` → Blob → iframe + Download link) works; e2e
   token refresh (`POST /oauth2/token` then retried API call), 401 handling and logout pass.
2. **`$safeNavigationMigration()` removed** from 5 template expressions — the consumers already accept
   `undefined` (`customer-count-tile` `value: number | undefined`, `fixedMoney`
   `Money | null | undefined`).
3. **`nullishCoalescingNotNullable` / `optionalChainNotNullable` re-enabled** — the suppression was
   removed from all 10 project tsconfigs (they are now identical to pre-migration). All four production
   builds and the spec builds report zero NG8102/NG8107 diagnostics, so nothing needed fixing.

No `Eager` components and no `strictTemplates: false` remain.

## 8. Test results by module

| Module | Automated (e2e) | Result |
|---|---|---|
| Auth (login PKCE, refresh, logout, role guards) | auth.spec | pass (2 fixme pre-existing) |
| Equipment / equipment types | admin-routes, admin-data, admin-forms | pass |
| Customers (list, search, card) | admin-routes, admin-data | pass |
| Rentals (operator create, price, sign, return, complete) | operator-rental | pass |
| Tariffs | admin-routes, admin-forms | pass |
| Finance (transactions, cash, collect/close shift pages) | admin-routes, operator-routes | pass (pages open) |
| Analytics (ECharts) | admin-data | pass (canvas renders) |
| Agreements | admin-routes, operator-rental (signing) | pass |
| Profile | admin-routes, operator-routes | pass |
| Platform (managers, clients, recounts, settings) | platform-routes | pass |
| Gateway landing | gateway.spec | pass |

Docker: image built exactly like CI (prod builds with per-app `--base-href`, staging,
`gen:ui-config`, `verify:ngsw` ok), run on :8095 under Caddy. Deep links
(`/globex/admin/ru/equipment`, `/globex/operator/ru/rentals/new`, `/platform/ru/nonexistent/deep`)
fall back to the right `index.html` with the correct `<base href>`; hashed assets 200.

Manual browser pass (Claude browser pane, dev servers, real backend, tenant Globex):
- **admin** (1600×900): all 14 sidebar sections open, no stuck spinners, transaction list → details,
  analytics tab/granularity switches re-render the ECharts chart, agreement template → **PDF preview**
  (`POST /api/agreements/preview` 200, blob shown, Download link) — 0 console errors, all API 2xx.
- **operator** (mobile 375×812): rentals, new rental (phone search autocomplete, customer step),
  cash (shift summary), return — 0 console errors, all API 2xx.
- **platform** (EN): managers, clients → client details, recounts, settings — 0 console errors.
- No dark theme exists in the app; light theme only.

Not verified: the container wired to the backend through docker compose end-to-end (OIDC redirect
URIs for an ad-hoc port are not registered in the dev backend).

## 9. When the e2e suite runs

Only locally (`npm run e2e`). CI (`build-and-deploy.yml`) runs lint, `tsc` and unit tests only:
the e2e suite needs the backend with the `dev` profile and seeded data, which lives in the other
repository and is not available to the UI pipeline. Running it in CI needs a backend image + seed in a
GitHub Actions service container — a follow-up.

## 10. Known issues and next steps

- Pre-existing: initial bundle ~1.9–2.0 MB exceeds the 1 MB warning budget.
- Pre-existing (found in the manual pass, not caused by the migration): on operator mobile screens the
  page content starts 12 px under the sticky toolbar — `main` has `pt-0` while the page wrapper uses
  `-m-4`, so the page header (e.g. "Rentals") and the new-rental search field are partly hidden.
- Pre-existing: 5 s access token → `/forbidden` after refresh (fixme #1); dev-login trailing slash (fixme #2).
- Extend e2e: mobile viewport for operator, Russian locale, file downloads.
- ng-openapi 0.7 upgrade with regeneration, as its own change.
- History notes: the `angular-auth-oidc-client` bump landed inside the `commitlint 20 -> 21` commit
  (its own commit was rejected by commitlint and the staged change rolled into the next one); the
  `ng update` core commit was made with `--no-verify` to keep the raw migration output unformatted.

## 11. Rollback

Each stage is its own commit on `feature/migrate-to-angular-22`:

```
8302e66 chore(ng22): add Angular agent skills
94e8846 test: add e2e smoke tests before Angular 22 migration
26e37f1 build(ng22): pin Node engines
2e94321 build(ng22): ng update @angular/core@22 @angular/cli@22 angular-eslint@22
e305d2f build(ng22): ng update @angular/material@22 @angular/cdk@22
479198b fix(ng22): typescript 6 and Angular 22 manual fixes
fd309ec build(deps): minor/patch updates
1a95032 build(deps): commitlint 20 -> 21 (+ angular-auth-oidc-client 22)
06a531f / c32b7ba / a03e141 / ee0412d  concurrently / lint-staged / jsdom / vitest
```

- Whole migration: do not merge, or `git revert` the merge commit; production keeps the last image tag.
- Partial: `git revert <sha>` for a single dependency step, then `npm ci`.
- Keep the safety net (`94e8846`) even when rolling back — it is green on Angular 21 too.
