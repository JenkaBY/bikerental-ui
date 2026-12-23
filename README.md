# Bike Rental UI

[![Build and Deploy](../../actions/workflows/build-and-deploy.yml/badge.svg)](../../actions/workflows/build-and-deploy.yml)
[![Deploy to GitHub Pages](../../actions/workflows/deploy-pages.yml/badge.svg)](../../actions/workflows/deploy-pages.yml)

A web-based point-of-sale (POS) interface for a bicycle rental shop, built with Angular 22 and Angular Material.
The backend lives in [JenkaBY/bike-rental](https://github.com/JenkaBY/bike-rental).

Public demo: https://jenkaby.github.io/bikerental-ui/

## Applications

| App      | Audience and form factor                | What it does                                                                                       |
| -------- | --------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Gateway  | everyone                                | index page: type the business slug, pick admin or operator                                         |
| Admin    | business admins, desktop (≥22" 1080p)   | equipment, types, tariffs, customers, rental and payment history, users                            |
| Operator | shop staff, mobile-first PWA            | rental creation, QR equipment scanning, return flow, active rentals dashboard                      |
| Platform | `PLATFORM_MANAGER` role, desktop        | platform managers, client registry with change history, platform-wide administration               |

Shared code lives in the `projects/shared` library, imported as `@bikerental/shared`.

## Quick start

Requires Node.js 24 (`.nvmrc`), the npm version from `packageManager` in `package.json`, and the backend on
`http://localhost:8080`.

```bash
npm install
npm start        # gateway http://localhost:4200, admin :4201, operator :4202, platform :4203
npm test         # unit tests
npm run fix      # auto-fix lint and formatting
```

All commands, dev login and commit rules: [docs/development.md](docs/development.md).

## Documentation

| Document                                                       | Read it for                                                         |
| -------------------------------------------------------------- | ------------------------------------------------------------------- |
| [docs/development.md](docs/development.md)                     | local setup, commands, automatic dev login, commit conventions      |
| [docs/api-client.md](docs/api-client.md)                       | regenerating the OpenAPI client and what to check afterwards        |
| [docs/auth.md](docs/auth.md)                                   | OIDC sign-in, redirect URIs, sessions, password change              |
| [docs/i18n.md](docs/i18n.md)                                   | adding and translating visible text                                 |
| [docs/deployment.md](docs/deployment.md)                       | workflows, GitHub Pages, the `pi` container, repository setup       |
| [docs/ghcr-retention.md](docs/ghcr-retention.md)               | which container images are deleted and which are kept                |
| [docs/dependency-updates.md](docs/dependency-updates.md)       | weekly Dependabot pull request and what is upgraded by hand         |
| [docs/pwa.md](docs/pwa.md)                                     | operator service worker, client version, kill switch                |
| [docs/main-flow.md](docs/main-flow.md)                         | the rental business process (Russian)                               |
| [docs/breakdown-codes.md](docs/breakdown-codes.md)             | cost breakdown codes and how to render them                         |
| [docs/spec-workflow.md](docs/spec-workflow.md)                 | how features are specified and delivered with agents                |
| [docs/angular-22-migration.md](docs/angular-22-migration.md)   | Angular 21 → 22 migration report (historical)                       |
| [architecture.md](architecture.md), [overview.md](overview.md) | system topology and component reference, generated for agents        |
| [AGENTS.md](AGENTS.md), [CLAUDE.md](CLAUDE.md)                 | rules for coding agents: conventions, and the Claude-specific layer |
