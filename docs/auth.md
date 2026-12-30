# Sign-in and sessions

Admin, operator and platform sign in through OIDC (authorization code + PKCE, `angular-auth-oidc-client`) against the
backend at `environment.apiUrl`. The gateway has no authentication. Admin and operator refuse a profile without
their own role, and platform admits only `PLATFORM_MANAGER`. The code is in `projects/shared/src/core/auth/`; each app only calls `provideOidcAuth(clientId)`. The guard and interceptor overview is in
[architecture.md](../architecture.md) → *Security Topology*.

## Redirect URIs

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

How the dev servers and the gateway handle the slug locally: [development.md](development.md#dev-servers).

## Things that are easy to break

- **Return addresses come from `document.baseURI`, never from `window.location.origin`.** The origin has no mount path,
  so on GitHub Pages it produces an address the backend does not know. `appBaseAddress()` in `dev-login.ts` builds it
  through `DeployedPath`.
- **The backend must register every address an environment can produce.** A new host or prefix needs a backend change
  first.
- **The code exchange happens once**, in the `checkAuth()` call of the app initializer. A second call finds the address
  without `code`/`state`, resets the session and starts a redirect loop.
- **Interceptors act on API requests only** (`isApiRequest`). The OIDC library's own discovery and token calls go
  through the same `HttpClient` and must not trigger a toast or a token refresh.
- **A 401 belongs to `apiAuthInterceptor`** (refresh, replay once, then login). `errorInterceptor` stays silent on it,
  otherwise every ordinary token expiry shows a toast.
- **Refresh runs on demand**, not on a timer (`silentRenew: false`): before a request, on tab focus and when the
  network returns, if the access token is within a minute of expiry. It needs the `offline_access` scope.

## Forced password change

`mustChangePassword` is read from the `must_change_password` claim of the access token, not from the profile returned by
`UsersService.me()`, which does not carry it reliably.

After a successful change `ChangePasswordComponent` refreshes the token: the backend builds the claims of a refreshed token
from current data, so `must_change_password` is false in it and no new sign-in is needed. If the refresh fails or still
carries the claim, the person signs in again. Startup data (`SESSION_DATA_LOADER`, provided in the `app.config.ts` of admin
and operator) is not loaded while the claim is set; it is loaded after the change.

### Activation of a new business

A business is `WAITING_FOR_CONFIRMATION` until its administrator replaces the emailed temporary password. Until then the
backend allows only `GET /api/auth/me` and `POST /api/auth/password`; everything else answers 403
`tenants.client.first_password_required`, which `errorInterceptor` turns into a move to `/change-password` without a toast.

- **The claim does not tell whether the business waits for activation.** `BusinessActivationService.isPending()` finds out by calling
  `GET /api/business`, so one 403 in the console is expected on this screen.
- **Admin** explains why the password is needed. **Operator** shows `OperatorChangePasswordComponent`, which sends the person
  to the admin app; staff with a reset password still change it in the operator app.
- **No token refresh while the change is running.** Replacing the temporary password ends every other session, and the backend
  recognises the current one by the access token of the request. `AuthService.withoutTokenRefresh()` holds the refresh back.
- **Activation is asynchronous.** `BusinessActivationService.waitUntilActive()` repeats the call for about 10 seconds, then the
  screen offers to try again.

An expired temporary password looks like wrong credentials at sign-in. The email has a link for a new one:

- `/platform/temporary-password#<token>` is public (`TemporaryPasswordComponent`). The token is a secret: it is read from the
  fragment, removed from the address at once, kept only in memory and sent only in the body of the two
  `/api/public/temporary-passwords` calls. Reloading the page therefore needs the link from the email again.
- `/platform/password#<token>` serves the password links sent before temporary passwords. They live 72 hours; the page can be
  removed once none is left.

## Checking it

Automatic dev login: [development.md](development.md#automatic-login-in-dev). Token-expiry, wrong-role and
suspended-business scenarios: the `agent-ui-testing` skill.
