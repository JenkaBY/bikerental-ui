import type { Observable } from 'rxjs';

export type CatalogImportMode = 'DRY_RUN' | 'COMMIT';

export type CatalogRowOutcome = 'CREATE' | 'UPDATE' | 'UNCHANGED' | 'DEACTIVATE';

export type CatalogFilePhase =
  | 'idle'
  | 'chosen'
  | 'checking'
  | 'clean'
  | 'invalid'
  | 'refused'
  | 'busy'
  | 'committing'
  | 'committed';

export type CatalogBannerSeverity = 'error' | 'warn' | 'success' | 'info';

export const CATALOG_FILE_MAX_BYTES = 5 * 1024 * 1024;

export interface CatalogFieldChange {
  readonly column: string;
  readonly oldValue: string | null;
  readonly newValue: string | null;
}

export interface CatalogImportRow {
  readonly sheet: string;
  readonly row: number | null;
  readonly key: string;
  readonly outcome: CatalogRowOutcome;
  readonly changes: readonly CatalogFieldChange[];
}

export interface CatalogCellError {
  readonly sheet: string;
  readonly row: number | null;
  readonly column: string;
  readonly columnLetter: string;
  readonly code: string;
  readonly params: Readonly<Record<string, unknown>>;
}

export interface CatalogImportTotals {
  readonly rows: number;
  readonly created: number;
  readonly updated: number;
  readonly unchanged: number;
  readonly removed: number;
  readonly errorCount: number;
}

export interface CatalogImportReport {
  readonly catalog: string;
  readonly mode: CatalogImportMode;
  readonly applied: boolean;
  readonly totals: CatalogImportTotals;
  readonly rows: readonly CatalogImportRow[];
  readonly errors: readonly CatalogCellError[];
}

export interface CatalogFileDownload {
  readonly blob: Blob;
  readonly fileName: string;
}

export interface CatalogStatusBanner {
  readonly severity: CatalogBannerSeverity;
  readonly text: string;
  readonly retryable: boolean;
  readonly dismissible: boolean;
}

export interface CatalogFileConfig {
  readonly catalogName: string;
  readonly fieldLabels: Readonly<Record<string, string>>;
  downloadTemplate(): Observable<CatalogFileDownload>;
  downloadExport(): Observable<CatalogFileDownload>;
  import(file: File, mode: CatalogImportMode): Observable<CatalogImportReport>;
}
