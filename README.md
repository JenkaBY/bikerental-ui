# Bike Rental UI

[![Build and Deploy](../../actions/workflows/build-and-deploy.yml/badge.svg)](../../actions/workflows/build-and-deploy.yml)
[![Deploy to GitHub Pages](../../actions/workflows/deploy-pages.yml/badge.svg)](../../actions/workflows/deploy-pages.yml)

A web-based point-of-sale (POS) interface for a bicycle rental shop, built with Angular 21 and Angular Material.

The latest stable version is available at: https://jenkaby.github.io/bikerental-ui/

## Modules

- **Admin** (desktop-first, ≥22" 1080p) — CRUD management of equipment, types, statuses, tariffs, customers, rental/payment history, users
- **Operator** (mobile-first, installable PWA) — rental creation, QR code equipment scanning, return flow, active rentals dashboard
- **Platform** (desktop-first, `/platform/`, port 4203) — platform-wide administration for the `PLATFORM_MANAGER` role; platform managers (list, create with a one-time temporary password, deactivate) and the client registry (list, register/edit, details with a paged change history). Admin and operator deny a profile without their own role, and the platform app denies everyone but platform managers

## Prerequisites

- Node.js 24
- npm 11.9.0

## Getting Started

```bash
npm install
npm start        # http://localhost:4200
npm test         # run tests
npm run build    # production build
npm run fix      # auto-fix all lint and formatting issues
npm run analyze  # visualize production bundle
```

### Automatic login in dev

Requires the backend running with the `dev` profile (`/api/dev/auth/{users,tokens,session}`, see
[JenkaBY/bike-rental#394](https://github.com/JenkaBY/bike-rental/issues/394)). Under `ng serve`
(`environment.ts`, `devAuth: true`) open any app with a `devLogin` query parameter:

```
http://localhost:4201/?devLogin=ADMIN&user=dev.admin.acme&at=PT30S&rt=PT10M
```

Parameters: `devLogin` (roles, comma-separated), `user`, `tenant`, `at` / `rt` (access / refresh
token TTL, ISO-8601 duration). The app redirects to the backend
session endpoint and returns logged in; opening another `devLogin` URL switches user. Every built
configuration (`dev`, `lan`, `production`) has `devAuth: false`; without the `dev` profile the app
logs one console warning and uses the normal login.

Raw tokens for API checks: `npm run dev-auth -- --users`, or
`npm run dev-auth -- --app operator --roles OPERATOR --at PT30S --field access_token`.

## Development Process

Before committing, the following checks run automatically via Husky:

1. **`pre-commit`** — `lint-staged` runs ESLint + Prettier on staged files only
2. **`commit-msg`** — `commitlint` enforces [Conventional Commits](https://www.conventionalcommits.org/)

Commit message format:

```
feat: add rental creation stepper
fix: correct tariff calculation
chore: update dependencies
```

To fix all issues manually before committing:

```bash
npm run fix
```

## CI/CD

The project uses GitHub Actions for continuous integration and deployment, split across **two
independent workflows** — they share no trigger and no job graph, because what they ship and when
they run are genuinely different decisions:

- **`build-and-deploy.yml`** — the `pi` target (preview & production). Runs on every push/PR to
  `main`/`master`: Lint & Format → Unit Tests → Build → `CI` gate → publish image to GHCR →
  **release preview automatically**. Also runnable by hand (`workflow_dispatch`) for the
  `disable_service_worker` emergency kill switch, master-only — an ordinary manual run builds and
  tests but publishes nothing. **Production** is never touched by this workflow: promoting an
  already-published tag to production is a deliberate act done by hand in `bike-rental` (see "The
  `pi` container" below).
- **`deploy-pages.yml`** — the `dev` target, GitHub Pages. **Manual only** (`workflow_dispatch`,
  never on push), and can be dispatched from **any branch or tag** — whichever ref should become the
  public demo. Runs its own Lint & Format → Unit Tests → Build → Deploy; nothing here talks to the
  `pi` target's build, GHCR, or `bike-rental`.
- **`ghcr-cleanup.yml`** — GHCR retention for `bike-rental-ui`: after every publish, deletes
  `sha-*` and untagged images older than 4 weeks, keeping `latest`, `v*`, `preview`, `prod` and
  every tag sharing an image with them. Manual run supports `older_than` and `dry_run`. See
  [docs/ghcr-retention.md](docs/ghcr-retention.md).
- **Gate job**: `build-and-deploy.yml`'s `CI` job aggregates lint/test/build results and fails if any
  of them failed; `deploy-pages.yml` has no separate gate since its own three jobs already run in
  sequence.
- **SPA routing**: a single path-aware `404.html` at the site root recovers deep links on Pages (see below)

There are **two deployment targets**, one per workflow:

|               | `pages` (dev) — `deploy-pages.yml`       | `pi` (preview & production) — `build-and-deploy.yml`                   |
| ------------- | ---------------------------------------- | ---------------------------------------------------------------------- |
| Where         | GitHub Pages — the public demo           | Both Pi hosts, behind the API stack's router                           |
| API           | the Render web service                   | that same Pi host's API — one image, either host                       |
| API base from | `vars.BIKE_RENTAL_TEST_API` (build time) | `window.location.origin` (runtime)                                     |
| Built with    | `--configuration production,dev`         | `--configuration production`                                           |
| Environment   | `environment.dev.ts`                     | `environment.prod.ts`                                                  |
| Apps          | gateway, admin, operator, platform       | gateway, admin, operator, platform (`scripts/apps.mjs`)                |
| Base href     | `/<repo>/`, `/<repo>/admin/`, …          | `/admin/`, `/operator/` (served as `/{slug}/admin/`, `/{slug}/operator/`) |
| Origin vs API | cross-origin (needs CORS)                | **same origin** — no preflights, no CORS on login                      |
| Routing       | static redirect files + root `404.html`  | generated Caddy config in the image                                    |
| Triggered by  | manual dispatch only, any branch         | push to master (preview); production promoted by hand in `bike-rental` |
| Delivered by  | `actions/deploy-pages`                   | image to GHCR + repository dispatch to `bike-rental`                   |

The gateway is the index page on both targets: it exists because something has to answer the bare
domain, and a page that lets a person pick beats a blind redirect into one of the two applications.
On Pages it doubles as the workaround for static hosting having no router to pick an
application. The container has one, so `pi` does not build it.

### Deployed layout & routing

Each app is built under its own base href and Angular i18n emits a **per-locale subdirectory**, so the
Pages site is laid out as:

```
/<repo>/                  → gateway (root redirect → /<repo>/en/)
/<repo>/{en,ru}/          → gateway shell
/<repo>/admin/            → redirect → /<repo>/admin/en/   (Create per-app locale redirects step; the query string and hash are kept)
/<repo>/admin/{en,ru}/    → admin SPA
/<repo>/operator/         → redirect → /<repo>/operator/en/
/<repo>/operator/{en,ru}/ → operator SPA
```

Two build steps plus a checked-in restore script make this work on static hosting:

- **Create per-app locale redirects** — a bare `/<repo>/admin/` (or `/operator/`) has no `index.html`
  because the real entry points live under `…/admin/en/` and `…/admin/ru/`. This step writes an
  `index.html` at each app root that forwards to the default (`en`) locale.
- **Add smart 404.html for SPA routing** — GitHub Pages only ever serves **one** `404.html`, the one at
  the site root; nested copies (e.g. `admin/en/404.html`) are never looked up. The root `404.html`
  inspects the requested path, works out which app/locale directory has the real `index.html`, and
  redirects there with the original path + query string packed into a `redirect` param — this is what
  lets deep links (and the OIDC `…/admin/en/?code=…&state=…` redirect) survive instead of losing
  their query string to a blind bounce.
- **SPA path-restore script** — the companion half of the previous step, checked in as the first thing
  in each app's `<head>`: `projects/{gateway,admin,operator}/src/index.html`. It reads the `redirect`
  param and calls `history.replaceState(...)` to put the original URL back _before_ Angular bootstraps,
  so the Router sees `…/admin/en/?code=…` instead of the bounce URL.

  > ⚠️ This script **must** live in the source `index.html` and must never be injected by a post-build
  > step. `index.html` is SHA1-pinned in the operator's `ngsw.json` `hashTable` at build time, so
  > rewriting it after `ng build` makes the service worker refuse to install the new version, degrade to
  > `EXISTING_CLIENTS_ONLY`, and pin every client to a stale cached build. The
  > **Verify ngsw.json hash integrity** CI step (`npm run verify:ngsw`) fails the build if any hashed
  > file is mutated post-build, and asserts one `ngsw.json` per app/locale declared in `angular.json`.
  > Because it is checked in rather than generated, a change to the redirect contract must be applied to
  > all three files.

### The `pi` container (preview & production)

Each Pi host serves everything from **one name**, split by path — the example below uses the
production host, and preview's router is configured identically under its own name
(`br-preview.jenkalt.keenetic.pro`). The Caddy router in the API stack publishes the API paths
explicitly and forwards everything else to this container. That router never learns which
applications or languages exist — the container owns that list, which is why even the site-root
redirect lives here and not there.

```
https://bike-rental.<host>/api/…           → the API (the router publishes these paths explicitly)
https://bike-rental.<host>/                → 302 /en/       (the gateway, ROOT_APP in apps.mjs)
https://bike-rental.<host>/{en,ru}/        → gateway — the index page, picks admin or operator
https://bike-rental.<host>/de/x            → 302 /en/x      (unbuilt locale falls back, path kept)
https://bike-rental.<host>/healthz         → the container is up
https://bike-rental.<host>/velo-riga/admin/{en,ru}/…  → admin SPA of business velo-riga (operator alike)
https://bike-rental.<host>/velo-riga/admin[/…]        → admin shell of the last-used locale (cookie), no redirect —
                                                       this is the sign-in callback / post-logout address
https://bike-rental.<host>/platform[/]                → 302 /platform/{last-used locale}/?<query> — the query survives the hop,
                                                       because this bare address is the platform's sign-in return address
https://bike-rental.<host>/velo-riga/anything-else    → 404 (only the two business SPAs live under a slug)
https://bike-rental.<host>/admin/{en,ru}/             → the build's own files; the shell sends a slug-less visit to /
https://bike-rental.<host>/wat             → 404
```

> **One origin is the point, not a coincidence.** Every API call carries an `Authorization` header,
> which is not CORS-safelisted — so a second origin would cost a preflight `OPTIONS` per endpoint per
> max-age window, each a full round trip out through the edge router and back. Same origin removes them,
> and removes the need for that router to preserve the `Origin` header, which was the one setting whose
> failure looked like a broken login rather than a routing fault.

Three files make that up, and none of them lists a locale by hand:

- **`scripts/apps.mjs`** — the application manifest. `CONTAINER_APPS` is the one list; adding an
  application means adding it here, adding the project to `angular.json`, and adding one `COPY` line to
  `docker/Dockerfile`.
- **`scripts/gen-ui-config.mjs`** (`npm run gen:ui-config`) — reads the assembled `staging/` tree and
  writes `docker/Caddyfile.generated`. The locales come from **which directories were actually built**,
  so adding a language (`angular.json` + `LOCALE_SEGMENTS` in `deployed-path.ts`) grows an alternation
  rather than adding a rule. It fails the build if a locale segment could not appear safely in a regex,
  if a locale shipped without an `index.html`, if the applications disagree on their locale sets, or if
  the fallback locale (`en`) is missing for any application.
- **`docker/Dockerfile`** — copies each application as **its own layer**, so a release that changed only
  one of them re-downloads only that one over the production host's residential uplink.

Deployment is indirect on purpose: this repository is public, and a self-hosted runner must not be
attached to a public repository, so the `notify-server` job asks the private API repository to
release the published tag to **preview** on every merge to `master`. That needs a `PI_DEPLOY_TOKEN`
secret here. Production never happens automatically: a person promotes that same tag by running
"Deploy UI to production" in `bike-rental` by hand, with `environment: production` — no rebuild, since
one image serves both hosts.

### OIDC redirect URIs (admin, operator & platform auth)

Admin and operator belong to **one business at a time**, named by the slug in their own address
(`/velo-riga/admin`). The authorization server reads the business from the slug in `redirect_uri`
and signs the person in to that business only, so each SPA sends its slug back unchanged:

| Client                 | `redirect_uri`                                 | `post_logout_redirect_uri`   |
| ---------------------- | ---------------------------------------------- | ---------------------------- |
| `bike-rental-admin`    | `{origin}{prefix}/{slug}/admin/`    | same |
| `bike-rental-operator` | `{origin}{prefix}/{slug}/operator/` | same |
| `bike-rental-platform` | `{origin}{prefix}/platform/` (the host redirects it to a locale shell and keeps `?code=…&state=…`) | same |

Every app returns to its locale-less base address with a trailing slash; the callback is
recognised by the `code` + `state` query parameters, not by the path.

The backend registers these as **templates** — everything around `{slug}` is matched literally — so
each environment registers its own:

| Environment      | Admin template (operator: same with `operator`, dev port 4202)                |
| ---------------- | ------------------------------------------------------------------------------ |
| local dev        | `http://localhost:4201/{slug}/admin/` (sign-in and logout)                     |
| `pages`          | `https://<user>.github.io/bikerental-ui/{slug}/admin/`                         |
| `pi` (both hosts) | `https://<host>/{slug}/admin/`                                                |

Neither address carries a locale. The SPA remembers the last locale in the `bikerental_locale`
cookie; the container (`gen-ui-config.mjs`) and the Pages `404.html` use it to pick the locale
shell for a locale-less address, and the app writes the locale segment back into the URL on boot
(`adoptTenantBase`, `shared/utils/tenant-base.ts`). An address without a slug cannot sign in and is
sent to the gateway, where the person types the slug. A refused refresh (`invalid_grant`) is
treated as signed out. **Breaking:** this ships together with the backend's TENANT-003 release —
an older UI cannot sign in against it, and this UI cannot sign in against an older backend.

In local dev each dev server proxies `/{slug}/{app}/…` to its own `/{app}/…`
(`proxy.admin.conf.json`, `proxy.operator.conf.json`), and the gateway forwards to the per-app
ports through `adminAddressTemplate` / `operatorAddressTemplate` in `environment.ts`.

`pages` (dev) is genuinely cross-origin from its API (GitHub Pages → Render), so its base comes from a
repository variable injected into `environment.dev.ts` at build time by the **Inject Bike Rental
API host into pages** step (the step fails the build if the variable is unset, rather than shipping a
client that can neither call the API nor log in). The variable is still named `BIKE_RENTAL_TEST_API`
— it held the same Render host before "dev" had that name, and renaming it needs no code change here:

| Target  | Repository variable    | Injected into        |
| ------- | ---------------------- | -------------------- |
| `pages` | `BIKE_RENTAL_TEST_API` | `environment.dev.ts` |

`pi` (preview and production) is served on the same origin as its API (see "The `pi` container"
above), so `environment.prod.ts` reads `window.location.origin` at runtime instead of taking a
build-time variable — the one published image then works unchanged on both Pi environments, which is
what lets a single `sha-<7>` be promoted from preview to production.

### Blocking Merges on Failed Build

To prevent merging pull requests when the build or tests fail:

1. Go to **Settings → Branches**
2. Add a **Branch protection rule** for `main` (and `master` if used)
3. Enable **Require status checks to pass before merging**
4. Search for and add **`CI`** as a required status check
5. Enable **Require branches to be up to date before merging** (recommended)

The `CI` job acts as a single required check that only passes when lint, tests, and build all succeed.

### GitHub Pages Setup

To enable deployment, configure your repository:

1. Go to **Settings → Pages**
2. Set **Source** to **GitHub Actions**
3. Go to **Settings → Environments → github-pages → Deployment branches and tags** and allow
   **All branches** — Pages is deployed by manually running **Deploy to GitHub Pages**
   (`deploy-pages.yml`) from whichever branch should become the public demo, so the environment must
   not be restricted to `main`/`master` the way GitHub sets it up by default.

## PWA (Operator)

The **operator** app is a Progressive Web App, so staff can install it on a phone. It uses Angular's
first-party service worker (`@angular/service-worker`).

- **Scope:** _installable; freshness-first, not offline-first_. Offline operation is **not a supported
  requirement today** — the config deliberately favours always serving the newest build over serving a
  cached one. Live data (backend API and the dev TimeTravel SSE stream) stays **network-only** and is
  never cached.
- **Config:**
  - `projects/operator/public/manifest.webmanifest` + `projects/operator/public/icons/` — installability
    metadata and icons (operator-scoped assets, wired as a second asset input in `angular.json`).
  - `projects/operator/ngsw-config.json` — caching rules (app shell `prefetch`, assets `lazy`) plus two
    staleness controls. Referenced by the operator build's `serviceWorker` option:
    - `navigationRequestStrategy: "freshness"` — navigations go to the network first and fall back to the
      cached shell only if the request _throws_, so a reachable network always yields the newest HTML.
    - `applicationMaxAge: "1d"` — a **self-healing backstop**, measured from the **build** timestamp
      baked into `ngsw.json` (not from install). Once a build is older than this, the worker stops
      serving it from cache and passes every request through to the network, which unpins a client that
      got stuck on a stale version. The trade-off is deliberate: a build older than 1d has no offline
      capability at all. **Do not enable offline support without revisiting this value.**
  - `provideServiceWorker('ngsw-worker.js', { enabled: !isDevMode(), … })` in `app.config.ts`. The service
    worker is **disabled in `ng serve`** — to test it, build production and serve the output (see below).
  - `PwaUpdateService` (`projects/operator/src/app/core/`) checks for updates on startup and when the tab
    becomes visible (throttled to once per 15 min), then offers a **dismissible** "Update available —
    Reload / Later" dialog via `SwUpdate`. It also prompts for a reload on `SwUpdate.unrecoverable`,
    which is how a client whose cached build lost a hashed asset (a GitHub Pages 404) self-heals.
- **Which version is a client running?** CI stamps the short commit SHA into two places:
  - `environment.appVersion` — baked into the bundle, so it reports the version of the code that is
    really executing (even when the worker is serving a stale build, which is when it matters). Shown to
    the user under **Profile → Preferences → App version**; ask an operator to read it out.
  - `ngsw.json` `appData` — describes the manifest, so the deployed version can be read off the live site
    without a browser:

    ```bash
    curl -s https://<pages-host>/<repo>/operator/en/ngsw.json | jq .appData
    ```

  A mismatch between the two is the signature of a client pinned to a stale build.

- **Kill switch (fleet-wide recovery).** If a deploy ever pins clients to a broken or stale build and no
  ordinary fix can reach them, run the **Build and Deploy** workflow manually on `master` with **`disable_service_worker: true`**. This ships Angular's `safety-worker.js` in place of
  `ngsw-worker.js`, which unregisters the service worker and deletes every `ngsw:` cache on each client
  that loads the app. Confirm clients recovered, then re-run the workflow normally to restore the PWA.
- **i18n:** the build is per-locale, so each locale folder (`dist/operator/browser/{en,ru}/`) gets its own
  `ngsw.json` + `ngsw-worker.js`, scoped to `/operator/<locale>/`.
- **Test the service worker locally** (it is off under `ng serve`):

  ```bash
  ng build operator --configuration production
  npx http-server -p 8080 -c-1 dist/operator/browser/en   # use an incognito window
  ```

## i18n

- Source language: `en-US` (all source strings in code are English via `$localize`)
- Runtime default locale: `ru` (Russian translations are provided in `src/locale/messages.ru.xlf`)
