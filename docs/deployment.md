# CI/CD and deployment

The project uses GitHub Actions for continuous integration and deployment, split across **two
independent workflows** — they share no trigger and no job graph, because what they ship and when
they run are genuinely different decisions:

- **`build-and-deploy.yml`** — the `pi` target (preview & production). Runs on every push/PR to
  `main`/`master`: Lint & Format → Unit Tests → Build → `CI` gate → publish image to GHCR →
  **release preview automatically**. **Production** is not touched by a merge: promoting an
  already-published tag is done by hand in `bike-rental` (see [The `pi` container](#the-pi-container-preview--production)).
  The one exception is a manual run (`workflow_dispatch`, master only) with `disable_service_worker`:
  that emergency kill switch publishes and releases straight to **production**, see
  [pwa.md](pwa.md#kill-switch). A manual run without it builds and tests but publishes nothing.
- **`deploy-pages.yml`** — the `dev` target, GitHub Pages. **Manual only** (`workflow_dispatch`,
  never on push), and can be dispatched from **any branch or tag** — whichever ref should become the
  public demo. Runs its own Lint & Format → Unit Tests → Build → Deploy; nothing here talks to the
  `pi` target's build, GHCR, or `bike-rental`.
- **`ghcr-cleanup.yml`** — GHCR retention for `bike-rental-ui`: after every publish, deletes
  `sha-*` and untagged images older than 4 weeks, keeping `latest`, `v*`, `preview`, `prod` and
  every tag sharing an image with them. See [ghcr-retention.md](ghcr-retention.md).
- **Gate job**: `build-and-deploy.yml`'s `CI` job aggregates lint/test/build results and fails if any
  of them failed; `deploy-pages.yml` has no separate gate since its own three jobs already run in
  sequence.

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
On Pages it also makes up for static hosting having no router to pick an application.

## GitHub Pages layout and routing

Each app is built under its own base href and Angular i18n emits a **per-locale subdirectory**, so the
Pages site is laid out as:

```
/<repo>/                       → redirect → /<repo>/en/
/<repo>/{en,ru}/               → gateway
/<repo>/{app}/                 → redirect → /<repo>/{app}/en/   (query string and hash are kept)
/<repo>/{app}/{en,ru}/         → the files of admin, operator and platform
/<repo>/{slug}/admin/…         → admin SPA of that business, restored by the root 404.html (operator alike)
```

Two build steps plus a checked-in restore script make this work on static hosting:

- **Create per-app locale redirects** — a bare `/<repo>/{app}/` has no `index.html` because the real entry points
  live under `…/{app}/en/` and `…/{app}/ru/`. This step writes an `index.html` at each app root that forwards to the
  default (`en`) locale.
- **Add smart 404.html for SPA routing** — GitHub Pages only ever serves **one** `404.html`, the one at
  the site root; nested copies (e.g. `admin/en/404.html`) are never looked up. The root `404.html`
  works out which app/locale directory has the real `index.html` and redirects there with the original path and query
  string packed into a `redirect` param. Deep links, business-slug addresses and the OIDC return
  (`…/{slug}/admin/?code=…&state=…`) survive this way. A business address without a locale opens the
  locale in the `bikerental_locale` cookie.
- **SPA path-restore script** — the companion half of the previous step, checked in as the first thing
  in the `<head>` of every app's `projects/{gateway,admin,operator,platform}/src/index.html`. It reads the `redirect`
  param and calls `history.replaceState(...)` to put the original URL back _before_ Angular bootstraps.

  > ⚠️ This script **must** live in the source `index.html` and must never be injected by a post-build
  > step. `index.html` is SHA1-pinned in the operator's `ngsw.json` `hashTable` at build time, so
  > rewriting it after `ng build` makes the service worker refuse to install the new version, degrade to
  > `EXISTING_CLIENTS_ONLY`, and pin every client to a stale cached build. The
  > **Verify ngsw.json hash integrity** CI step (`npm run verify:ngsw`) fails the build if any hashed
  > file is mutated post-build, and asserts one `ngsw.json` per app/locale declared in `angular.json`.
  > Because it is checked in rather than generated, a change to the redirect contract must be applied to
  > all four files.

## The `pi` container (preview & production)

Each Pi host serves everything from **one name**, split by path — the example below uses the
production host, and preview's router is configured identically under its own name
(`br-preview.jenkalt.keenetic.pro`). The Caddy router in the API stack publishes the API paths
explicitly and forwards everything else to this container. That router never learns which
applications or languages exist — the container owns that list, which is why even the site-root
redirect lives here and not there.

```
https://bike-rental.<host>/api/…           → the API (the router publishes these paths explicitly)
https://bike-rental.<host>/                → 302 /en/       (the gateway, ROOT_APP in apps.mjs)
https://bike-rental.<host>/{en,ru}/        → gateway — the index page, type the slug, pick admin or operator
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

## API address per target

`pages` (dev) is genuinely cross-origin from its API (GitHub Pages → Render), so its base comes from a
repository variable injected into `environment.dev.ts` at build time by the **Inject Bike Rental
API host into pages** step (the step fails the build if the variable is unset, rather than shipping a
client that can neither call the API nor log in). The variable is still named `BIKE_RENTAL_TEST_API`
— it held the same Render host before "dev" had that name, and renaming it needs no code change here.

`pi` (preview and production) is served on the same origin as its API (see [The `pi` container](#the-pi-container-preview--production)
above), so `environment.prod.ts` reads `window.location.origin` at runtime instead of taking a
build-time variable — the one published image then works unchanged on both Pi environments, which is
what lets a single `sha-<7>` be promoted from preview to production.

The sign-in addresses each environment registers are in [auth.md](auth.md#redirect-uris).

## Repository setup

| Setting                         | Kind     | Used for                                                       |
| ------------------------------- | -------- | -------------------------------------------------------------- |
| `BIKE_RENTAL_TEST_API`          | variable | API address of the Pages build                                 |
| `PI_DEPLOY_TOKEN`               | secret   | asking `bike-rental` to release a published tag                |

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
