# Dependency updates

Dependabot opens **one** pull request with every available update each Monday at 05:00 UTC. The configuration is
`.github/dependabot.yml`; GitHub reads it from `master` only. The same CI runs on this pull request as on any other.
Nothing is merged automatically, and every merge to `master` releases to preview.

The pull request covers the npm packages, the GitHub Actions in `.github/workflows/` and the base image in
`docker/Dockerfile`, major versions included. Dependabot offers a release only after it has been public for three days.

## What does not arrive

- **Angular majors**, including `angular-eslint`, `angular-auth-oidc-client` and `ngx-echarts`. They need the code
  migrations of `ng update`, which Dependabot does not run. Upgrade by hand: `npx ng update @angular/core @angular/cli`.
- **TypeScript minors and majors.** Each Angular version accepts a single TypeScript minor, so upgrade it with Angular.

## When one update breaks the pull request

One bad update holds back all the others. Add the package to `ignore` in `.github/dependabot.yml` with the
`update-types` that fail, merge that, and let Dependabot rebuild the pull request. Remove the entry once the package has
been upgraded separately.

## Before merging

CI covers lint, unit tests and the production builds. It does not run the Playwright suite and does not build the
container image, so check the apps by hand when a runtime package or the `caddy` image changes.

To run it outside the schedule: GitHub → **Insights → Dependency graph → Dependabot → Check for updates**.
