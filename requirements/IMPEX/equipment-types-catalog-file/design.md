# IMPEX — Equipment types catalog file (design handoff)

Handoff: JenkaBY/bikerental-ui#254 (backend JenkaBY/bike-rental#524). Admin app, desktop-first (≥22" 1080p).
Scope: download template, download export, check a filled .xlsx (DRY_RUN), read report, load it (COMMIT).
The screen is generic: equipment types is the first catalog; equipment, tariffs, … reuse it by config.

## 1. Placement

**Own route, not a dialog.** The report can hold hundreds of rows and cell errors; the admin keeps the
spreadsheet open next to it and works through the list. A dialog would be cramped and lost on Esc.

- Route: `/admin/equipment-types/file` (child of the shell, lazy). Title: "Spreadsheet import/export".
- Entry: on `equipment-type-list`, in `.page-actions-bar`, a `mat-stroked-button` **after** "New equipment
  type": icon `upload_file`, label "Import / export". Navigates to `file`.
- Page uses `app-page-header` (back → `/admin/equipment-types`, title "Equipment types — spreadsheet").
- Back while a COMMIT runs: not blocked (request continues; list reloads on return via store).

## 2. Layout (single column, max-width 1100px, `p-4 gap-4 flex flex-col`)

```
┌ page-header: ← Equipment types — spreadsheet ───────────────────────────┐
├ Card 1 "Get a file" ────────────────────────────────────────────────────┤
│  Start from the template, or export the current catalog to edit it.    │
│  [⬇ Download template]  [⬇ Export catalog]                              │
├ Card 2 "Upload a file" ─────────────────────────────────────────────────┤
│  Step 1 Check → Step 2 Load   (stepper hint text, not mat-stepper)     │
│  ┌ drop zone (dashed) ───────────────────────────────────────────────┐ │
│  │ 📄 Drop an .xlsx file here or [Choose file]   Up to 5 MB          │ │
│  │   — or, when chosen —  📄 catalog.xlsx · 48 KB   [Replace] [✕]    │ │
│  └───────────────────────────────────────────────────────────────────┘ │
│  [Check file]  [Load into catalog]          (progress-bar while busy)  │
│  ▸ status banner (refusal / busy / committed / file changed)           │
├ Card 3 "Check result" / "Load result" (only when a report exists) ─────┤
│  totals strip · segmented-tabs [Changes (n)] [Errors (n)]              │
│  table + app-paginator                                                 │
└─────────────────────────────────────────────────────────────────────────┘
```

Cards: `mat-card` appearance outlined, same as `file-download-page`. Card titles `text-base font-semibold`.

## 3. Components

### Shared (in `projects/shared/src/shared/components/catalog-file/`, exported from `@bikerental/shared`)

| Component                                                               | Kind                               | Inputs                                                             | Outputs                        |
| ----------------------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------ | ------------------------------ |
| `CatalogFilePanelComponent` `app-catalog-file-panel`                    | smart; provides `CatalogFileStore` | `config: CatalogFileConfig` (required)                             | `committed: void`              |
| `CatalogFileDropzoneComponent` `app-catalog-file-dropzone`              | dumb                               | `file: File \| null`, `maxBytes: number`, `disabled: boolean`      | `fileChange: File \| null`     |
| `CatalogImportTotalsComponent` `app-catalog-import-totals`              | dumb                               | `report: CatalogImportReport`, `mode: 'DRY_RUN' \| 'COMMIT'`       | –                              |
| `CatalogImportChangesTableComponent` `app-catalog-import-changes-table` | dumb                               | `rows: CatalogImportRow[]`, `fieldLabels: Record<string,string>`   | –                              |
| `CatalogImportErrorsTableComponent` `app-catalog-import-errors-table`   | dumb                               | `errors: CatalogCellError[]`, `fieldLabels: Record<string,string>` | –                              |
| `CatalogImportStatusBannerComponent` `app-catalog-import-status-banner` | dumb                               | `status: CatalogStatusBanner \| null`                              | `retry: void`, `dismiss: void` |

`CatalogFileConfig` (domain model in `core/models`):

```ts
interface CatalogFileConfig {
  catalogName: string; // $localized, e.g. Labels.EquipmentTypesCatalog
  downloadTemplate(): Observable<Blob>;
  downloadExport(): Observable<Blob>;
  import(file: File, mode: 'DRY_RUN' | 'COMMIT'): Observable<CatalogImportReport>;
  fieldLabels: Record<string, string>; // backend field key → $localized column label
}
```

Admin side: `EquipmentTypeFilePageComponent` (`projects/admin/src/app/equipment-types/`) = page-header +
`<app-catalog-file-panel [config]="config" (committed)="store.reload()" />`. Reuse for tariffs = new page +
new config only.

Reused shared parts: `page-header`, `segmented-tabs` (state mode, `activeId`/`(tabSelect)`), `paginator`,
`FileSizePipe`, `NotificationService`, `ApiErrorParser`, `ErrorMessageResolver`. Downloads use the same
blob-save helper as `file-download` / client exports (filename from `Content-Disposition`, fallback
`equipment-types-template.xlsx` / `equipment-types-export-YYYY-MM-DD.xlsx`).

## 4. State machine (`CatalogFileStore`, signal store, feature-provided)

State: `file`, `phase`, `report`, `reportMode`, `checkedFile` (identity of the file that passed check:
`name+size+lastModified`), `banner`, `downloading: 'template'|'export'|null`.

| Phase        | Entered by              | UI                                                                                   |
| ------------ | ----------------------- | ------------------------------------------------------------------------------------ |
| `idle`       | page open, file removed | dropzone empty; both buttons disabled                                                |
| `chosen`     | file picked             | file chip; Check enabled; Load disabled                                              |
| `checking`   | Check clicked           | indeterminate bar in card 2; dropzone+buttons disabled; previous report hidden       |
| `clean`      | DRY_RUN 200             | report card (mode DRY_RUN); success banner; **Load enabled**                         |
| `invalid`    | 422 `rows_invalid`      | report card opens on **Errors** tab; error banner; Load disabled                     |
| `refused`    | any other refusal       | error banner with code copy; no report card; Load disabled                           |
| `busy`       | 503 busy                | warn banner with [Try again] (repeats the last action, same mode)                    |
| `committing` | Load clicked            | bar; everything disabled incl. Replace/✕; downloads stay enabled                     |
| `committed`  | COMMIT 200              | report card (mode COMMIT); success banner; dropzone reset to empty; emit `committed` |

Rules:

- **Load** enabled only when `phase === 'clean'` and current file identity equals `checkedFile`.
  Replacing/removing the file → `chosen`/`idle`, clears report and `checkedFile`.
- A report with `0` creates/updates/deletes still counts as clean; Load stays enabled but copy says
  "Nothing to change" and Load is **disabled** (nothing to commit).
- Clicking Load opens `confirm-dialog`: title "Load into catalog?", body "{created} new, {updated}
  changed, {deleted} removed. This changes the live catalog." confirm "Load", cancel "Cancel".
  (Omit the "removed" part if the backend never deletes.)
- If COMMIT returns 422 `rows_invalid` (catalog changed between check and load): show it as `invalid`,
  banner "The catalog changed since the check. Fix the rows below and check again."
- Client-side pre-checks before any request: extension `.xlsx` (else banner unsupported_format), size
  ≤ `maxBytes` 5 MB (else banner too_large). No request sent.
- Requests use `suppressErrorNotification()`; errors render in the banner, never as toasts.
  Exception: download failures → `NotificationService.error(resolved)`.
- Download buttons: disabled + spinner icon while their own download runs; independent of upload.

## 5. Report presentation

**Totals strip** (`app-catalog-import-totals`): four chips in a row, `text-sm`, tabular numbers:
`Rows {total}` · `New {created}` (green) · `Changed {updated}` (blue) · `Unchanged {unchanged}` (slate) ·
`Errors {errorCount}` (red, only if > 0). Map to whatever totals fields the report has; hide zero chips
except Rows.

**Tabs** (`segmented-tabs`, state mode): `Changes ({n})`, `Errors ({n})`. Errors tab hidden when 0.
Default: Errors if any, else Changes.

**Changes table** (`mat-table`, paginated 20): columns
`Row` (spreadsheet row number, right-aligned, mono) · `Action` (badge: New / Changed / Unchanged / Removed)
· `Key` (slug) · `Changes`. Changes cell lists each field change on its own line:
`<field label>: <s>before</s> → **after**`; for New only `field: value`; empty value renders as
"(empty)" italic slate. Filter toggle above table: "Show unchanged rows" (`mat-slide-toggle`, default off).

**Errors table** (`mat-table`, paginated 20), sorted sheet → row → column: columns
`Cell` (mono, e.g. `Types!C14` = sheet!column+row) · `Column` (field label if known) · `Problem`
(resolved copy). Helper line above: "Fix these cells in your file, save it and check it again."
Copy-able cell ref: `matTooltip` "Copy cell address" + copy icon button (CDK Clipboard).

## 6. Status banner

Inline block (not snackbar), `role="alert"` for errors / `role="status"` otherwise, icon + text, left
border 4px: error red-600, warn amber-600, success green-600, info slate. `dismiss` ✕ on success only.

## 7. UX copy (English source; add all to `Labels` / error-messages, ru by dev)

### Page & actions

| Key                             | Text                                                                              |
| ------------------------------- | --------------------------------------------------------------------------------- |
| ImpexEntryButton                | Import / export                                                                   |
| ImpexPageTitle                  | Equipment types — spreadsheet                                                     |
| ImpexGetFileTitle               | Get a file                                                                        |
| ImpexGetFileHint                | Start from the template, or export the current catalog to edit it.                |
| ImpexDownloadTemplate           | Download template                                                                 |
| ImpexDownloadExport             | Export catalog                                                                    |
| ImpexUploadTitle                | Upload a file                                                                     |
| ImpexStepsHint                  | First check the file. If the check is clean, load the same file into the catalog. |
| ImpexDropHint                   | Drop an .xlsx file here or                                                        |
| ImpexChooseFile                 | Choose file                                                                       |
| ImpexSizeLimit                  | .xlsx, up to {maxSize}                                                            |
| ImpexReplaceFile                | Replace                                                                           |
| ImpexRemoveFile                 | Remove file                                                                       |
| ImpexCheck                      | Check file                                                                        |
| ImpexChecking                   | Checking the file…                                                                |
| ImpexLoad                       | Load into catalog                                                                 |
| ImpexLoading                    | Loading into the catalog…                                                         |
| ImpexLoadDisabledHint (tooltip) | Check this file first. Load is available after a clean check.                     |
| ImpexConfirmTitle               | Load into catalog?                                                                |
| ImpexConfirmBody                | {created} new, {updated} changed. This changes the live catalog.                  |
| ImpexConfirmOk                  | Load                                                                              |

### Report

| Key                   | Text                                                      |
| --------------------- | --------------------------------------------------------- |
| ImpexCheckResultTitle | Check result                                              |
| ImpexLoadResultTitle  | Load result                                               |
| ImpexTotalRows        | Rows                                                      |
| ImpexTotalNew         | New                                                       |
| ImpexTotalChanged     | Changed                                                   |
| ImpexTotalUnchanged   | Unchanged                                                 |
| ImpexTotalRemoved     | Removed                                                   |
| ImpexTotalErrors      | Errors                                                    |
| ImpexTabChanges       | Changes ({count})                                         |
| ImpexTabErrors        | Errors ({count})                                          |
| ImpexColRow           | Row                                                       |
| ImpexColAction        | Action                                                    |
| ImpexColKey           | Key                                                       |
| ImpexColChanges       | Changes                                                   |
| ImpexColCell          | Cell                                                      |
| ImpexColColumn        | Column                                                    |
| ImpexColProblem       | Problem                                                   |
| ImpexEmptyValue       | (empty)                                                   |
| ImpexShowUnchanged    | Show unchanged rows                                       |
| ImpexErrorsHelp       | Fix these cells in your file, save it and check it again. |
| ImpexCopyCell         | Copy cell address                                         |
| ImpexCellCopied       | Cell address copied                                       |
| ImpexNoChanges        | The file matches the catalog. Nothing to change.          |

### Banners

| State              | Text                                                                                   |
| ------------------ | -------------------------------------------------------------------------------------- |
| clean              | The file is valid. {changes} rows will change. Review the changes, then load the file. |
| clean, none        | The file is valid and matches the catalog. Nothing to load.                            |
| invalid            | {count} cells need fixing. Nothing was changed.                                        |
| invalid after load | The catalog changed since the check. Fix the rows below and check again.               |
| committed          | Catalog updated: {created} new, {updated} changed.                                     |
| busy               | Another import is running. Try again in a minute. — button **Try again**               |

### Refusal codes (register in `error-code.ts` + `error-messages.ts`; params interpolated)

| Code                            | Status | Text                                                                                                                                       |
| ------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| catalog_file.too_large          | 413    | The file is too large. The limit is {maxBytes → formatted, e.g. 5 MB}.                                                                     |
| catalog_file.unsupported_format | 415    | This file type isn't supported. Upload an .xlsx file saved from Excel or a compatible app.                                                 |
| catalog_file.unreadable         | 422    | We couldn't read this file. Open it in Excel, save it again as .xlsx and retry.                                                            |
| catalog_file.unsafe             | 422    | This file can't be accepted because it contains macros, links or other unsafe content. Save a plain .xlsx copy and retry.                  |
| catalog_file.too_many_rows      | 422    | The file has too many rows. The limit is {maxRows} rows. Split it into smaller files.                                                      |
| catalog_file.wrong_catalog      | 422    | This file is for a different catalog. Download the equipment types template and use it instead. ("equipment types" = `config.catalogName`) |
| catalog_file.template_outdated  | 422    | This file was made from an old template. Download a new template or export, and copy your rows into it.                                    |
| catalog_file.headers_invalid    | 422    | The column headers don't match the template. Don't rename, move or delete header cells.                                                    |
| catalog_file.busy               | 503    | Another import is running. Try again in a minute.                                                                                          |
| catalog_file.rows_invalid       | 422    | {count} cells need fixing. Nothing was changed.                                                                                            |
| (unknown / network)             | –      | The file couldn't be processed. Try again. If it keeps failing, contact support.                                                           |

### Cell error codes (per-cell `code` + `params`)

The backend list of cell codes is not in the handoff; dev must take them from the OpenAPI/backend enum
and add one message each. Pattern and suggested copy for the usual set:

| Code (example)      | Text                                           |
| ------------------- | ---------------------------------------------- |
| …required           | This cell is required.                         |
| …too_long           | Too long: up to {max} characters.              |
| …invalid_format     | Wrong format. Expected {expected}.             |
| …duplicate          | Duplicate value — also used in row {otherRow}. |
| …not_found          | No {entity} with this value: "{value}".        |
| …out_of_range       | Must be between {min} and {max}.               |
| (unknown cell code) | This value isn't valid.                        |

Copy rules: sentences, no "Error:" prefix, say what to do next, never show raw codes or exception text.

## 8. Accessibility & keyboard

- Dropzone is a `<button>`-backed label for a hidden `input[type=file][accept=.xlsx]`; Enter/Space opens the
  picker; drag-over state `border-primary bg-primary/5`; `aria-describedby` → size hint.
- Busy phases set `aria-busy="true"` on card 2; banners use live regions (see §6).
- After check, focus moves to the report card heading (or banner on refusal).
- Colour never alone: action badges and banners also carry icon + text.

## 9. Out of scope / notes for dev

- No tests (MVP rule). Run `npm run generate:api` first; map report/errors through `core/mappers`.
- If the report already contains a ready cell address string, use it; else build `sheet!{column}{row}`.
- Backend field keys → labels live in the page config so the shared tables stay catalog-agnostic.
