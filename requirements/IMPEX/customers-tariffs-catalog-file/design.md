# IMPEX — customers and tariffs catalog spreadsheets (admin)

Extends the equipment types flow (`../equipment-types-catalog-file/design.md`) to customers and tariffs.
Source task: JenkaBY/bikerental-ui#258 (backend: JenkaBY/bike-rental#529, IMPEX-001 FR-05 / FR-06).

## Routes (ADMIN only, under the admin layout `adminGuard`)

| Route             | Page                        | Entry point                                   |
| ----------------- | --------------------------- | --------------------------------------------- |
| `/customers/file` | `CustomerFilePageComponent` | "Import / export" button on the customer list |
| `/tariffs/file`   | `TariffFilePageComponent`   | "Import / export" button on the tariff list   |

Both pages pass a `CatalogFileConfig` to the shared `app-catalog-file-panel`.

## API services (admin app, not shared)

These catalogs are admin-only, so their services live in `projects/admin`:
`customers/customer-catalog-file.service.ts`, `tariffs/tariff-catalog-file.service.ts` and the common
download helper `catalog-file/catalog-file-download.service.ts`. The earlier catalogs still live in
`shared`; moving them is tracked in JenkaBY/bikerental-ui#259.

## Tariffs: existing active tariffs

The tariff page asks what to do with active tariffs that are not in the file: `KEEP` (default) or
`DEACTIVATE_OTHERS`, sent as `existingTariffs`. The choice is projected into the panel's upload section (`[catalogOptions]` slot), above the Check / Load buttons. Changing it re-runs the DRY_RUN check on the already chosen file automatically; `CatalogFileStore` drops replies of a superseded run, so a check made under one choice can never be loaded under the other. The backend's `extraOutcomes`
(the `DEACTIVATE` tariffs) are mapped into report rows by `CatalogFileMapper`, so they show in the
changes table with the "Deactivated" chip and in the "Deactivated" total (tariffs are never deleted, only deactivated).

## Errors

- `validation.not_before` (`params.value`, e.g. `1940-01-01`) has its own message; `validation.size`
  and `validation.pattern` were already registered.
- `catalog_file.too_many_rows` (`maxRows`) wording now also fits a refused export.
- The customer create dialog and the profile edit form send with `suppressErrorNotification()` and
  bind field errors with `applyServerErrors`; errors without fields are toasted via the resolver.
