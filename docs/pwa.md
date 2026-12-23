# Operator PWA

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

- **i18n:** the build is per-locale, so each locale folder (`dist/operator/browser/{en,ru}/`) gets its own
  `ngsw.json` + `ngsw-worker.js`.

## Kill switch

If a deploy ever pins clients to a broken or stale build and no ordinary fix can reach them, run the **Build and
Deploy** workflow manually on `master` with **`disable_service_worker: true`**. It ships Angular's `safety-worker.js`
in place of `ngsw-worker.js`, which unregisters the service worker and deletes every `ngsw:` cache on each client that
loads the app. This run is released to **production** and moves the `prod` image tag; it is the only way this
repository deploys to production.

After clients have recovered, restore the PWA by promoting an ordinary `sha-<7>` image to production in
`bike-rental`. Re-running this workflow without the flag publishes nothing.

## Testing the service worker locally

It is off under `ng serve`, so build production and serve the output:

```bash
npx ng build operator --configuration production
npx http-server -p 8080 -c-1 dist/operator/browser/en   # use an incognito window
```
