# Local development

## Prerequisites

- Node.js 24 (`.nvmrc`; other accepted versions are in `engines` of `package.json`)
- npm, the version pinned by `packageManager` in `package.json`
- The backend ([JenkaBY/bike-rental](https://github.com/JenkaBY/bike-rental)) on `http://localhost:8080`; run it with
  the `dev` profile for automatic login and e2e tests

## Dev servers

| App      | Address                                  | Start one app            | Russian build               |
| -------- | ---------------------------------------- | ------------------------ | --------------------------- |
| gateway  | `http://localhost:4200`                  | `npm run start:gateway`  | —                           |
| admin    | `http://localhost:4201/{slug}/admin/`    | `npm run start:admin`    | `npm run start:admin:ru`    |
| operator | `http://localhost:4202/{slug}/operator/` | `npm run start:operator` | `npm run start:operator:ru` |
| platform | `http://localhost:4203/platform/`        | `npm run start:platform` | `npm run start:platform:ru` |

`npm start` runs all four, `npm run start:ru` the three Russian builds, `npm run start:lan` all four against the LAN
address in `environment.lan.ts` (for testing on a phone).

Each business app's dev server proxies `/{slug}/{app}/…` to its own `/{app}/…` (`proxy.admin.conf.json`,
`proxy.operator.conf.json`), and the gateway forwards to the per-app ports through `adminAddressTemplate` /
`operatorAddressTemplate` in `environment.ts`.

## Commands

| Command                 | What it does                                                                |
| ----------------------- | --------------------------------------------------------------------------- |
| `npm run build:all`     | production build of the four apps (`build:<app>` for one)                   |
| `npm test`              | Vitest once for gateway, admin, operator and shared                         |
| `npm run test:coverage` | the same with coverage                                                      |
| `npm run e2e`           | Playwright smoke suite against a real `dev`-profile backend (`npm run e2e:install` once) |
| `npm run lint`          | ESLint for every project                                                    |
| `npm run fix`           | ESLint `--fix` + Prettier                                                   |
| `npm run generate:api`  | regenerate the API client, see [api-client.md](api-client.md)               |
| `npm run i18n:extract`  | extract strings, see [i18n.md](i18n.md)                                     |
| `npm run i18n:check`    | fail when a string has no Russian translation                               |
| `npm run dev-auth`      | issue raw tokens for API checks, see below                                  |

## Automatic login in dev

Requires the backend running with the `dev` profile (`/api/dev/auth/{users,tokens,session}`, see
[JenkaBY/bike-rental#394](https://github.com/JenkaBY/bike-rental/issues/394)). Under `ng serve`
(`environment.ts`, `devAuth: true`) open an app at its own address with a `devLogin` query parameter:

```
http://localhost:4201/acme/admin/?devLogin=ADMIN&user=dev.admin.acme&at=PT30S&rt=PT10M
```

Parameters: `devLogin` (roles, comma-separated), `user`, `tenant`, `at` / `rt` (access / refresh
token TTL, ISO-8601 duration). The app redirects to the backend
session endpoint and returns logged in; opening another `devLogin` URL switches user. Every built
configuration (`dev`, `lan`, `production`) has `devAuth: false`; without the `dev` profile the app
logs one console warning and uses the normal login.

Raw tokens for API checks: `npm run dev-auth -- --users`, or
`npm run dev-auth -- --app operator --roles OPERATOR --at PT30S --field access_token`.

An address without a business slug opens the gateway, so admin and operator need `/{slug}/{app}/`. Seeded users, token
lifetimes for auth scenarios and troubleshooting are in the `agent-ui-testing` skill
(`.claude/skills/agent-ui-testing/SKILL.md`).

## Commits

Before committing, the following checks run automatically via Husky:

1. **`pre-commit`** — `lint-staged` runs ESLint + Prettier on staged files only
2. **`commit-msg`** — `commitlint` enforces [Conventional Commits](https://www.conventionalcommits.org/)

Commit message format:

```
feat: add rental creation stepper
fix: correct tariff calculation
chore: update dependencies
```

Run `npm run fix` to repair lint and formatting by hand.
