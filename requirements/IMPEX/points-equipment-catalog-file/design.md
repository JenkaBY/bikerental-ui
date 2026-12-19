# IMPEX — rental points and equipment catalog spreadsheets (admin)

Extends the equipment types flow (`../equipment-types-catalog-file/design.md`) to two more catalogs.
Source task: JenkaBY/bikerental-ui#256 (backend: JenkaBY/bike-rental#527, IMPEX-001 FR-03 / FR-04).

## Routes (ADMIN only, under the admin layout `adminGuard`)

| Route             | Page                         | Entry point                                 |
| ----------------- | ---------------------------- | ------------------------------------------- |
| `/points/file`    | `PointFilePageComponent`     | "Import / export" button on the points page |
| `/equipment/file` | `EquipmentFilePageComponent` | "Import / export" button on equipment list  |

Both pages pass a `CatalogFileConfig` to the shared `app-catalog-file-panel`; the panel, store,
report tables and banner are unchanged.

## API services (`core/api/catalog-file/`)

`RentalPointCatalogFileService` (`/api/rental-points/…`) and `EquipmentCatalogFileService`
(`/api/equipment/…`) mirror `EquipmentTypeCatalogFileService`: `template()`, `export()`,
`importFile(file, mode)` with `DRY_RUN` / `COMMIT`.

Load order for administrators: equipment types → rental points → equipment.

## Errors

- New cell codes: `point.catalog.new_point_closed`, `validation.country_code`. Already registered and
  reused: `point.slug.duplicate`, `point.status.transition_forbidden`,
  `point.location.currency_mismatch`, `validation.past_or_present`, `catalog_file.reference.not_found`.
- `subscriptions.limit.reached` refuses the whole file. `resolveCatalogFile` renders the dimension
  limit message plus `usage`, `requested` and `released`, and hints that decommissioning equipment or
  permanently closing points in the same file frees places.
