import type { HttpResponse } from '@angular/common/http';
import { api } from '@bikerental/shared';

type CatalogCellErrorResponse = api.CatalogCellError;
type CatalogImportReportResponse = api.CatalogImportReport;
type ExtraOutcome = api.ExtraOutcome;
type FieldChange = api.FieldChange;
type RowResult = api.RowResult;
import type {
  CatalogCellError,
  CatalogFieldChange,
  CatalogFileDownload,
  CatalogImportReport,
  CatalogImportRow,
  CatalogImportTotals,
} from './catalog-file.model';

export class CatalogFileMapper {
  static reportFromResponse(r: CatalogImportReportResponse): CatalogImportReport {
    const errors = (r.errors ?? []).map(CatalogFileMapper.cellError);
    const rows = [
      ...(r.rows ?? []).map(CatalogFileMapper.row),
      ...(r.extraOutcomes ?? []).map(CatalogFileMapper.extra),
    ];
    const t = r.totals;
    const totals: CatalogImportTotals = {
      rows: t?.rows ?? rows.length,
      created: t?.create ?? 0,
      updated: t?.update ?? 0,
      unchanged: t?.unchanged ?? 0,
      removed: t?.deactivate ?? 0,
      errorCount: errors.length,
    };
    return {
      catalog: r.catalog ?? '',
      mode: r.mode ?? 'DRY_RUN',
      applied: r.applied ?? false,
      totals,
      rows,
      errors,
    };
  }

  static reportFromProblem(body: unknown): CatalogImportReport | null {
    if (typeof body !== 'object' || body === null) return null;
    const report = (body as Record<string, unknown>)['report'];
    if (typeof report !== 'object' || report === null) return null;
    return CatalogFileMapper.reportFromResponse(report as CatalogImportReportResponse);
  }

  static downloadFromResponse(res: HttpResponse<Blob>, fallbackName: string): CatalogFileDownload {
    return {
      blob: res.body ?? new Blob(),
      fileName: api.extractFilenameFromContentDisposition(
        res.headers.get('Content-Disposition'),
        fallbackName,
      ),
    };
  }

  private static row(r: RowResult): CatalogImportRow {
    return {
      sheet: r.sheet ?? '',
      row: r.row ?? null,
      key: r.key ?? '',
      outcome: r.outcome ?? 'UNCHANGED',
      changes: (r.changes ?? []).map(CatalogFileMapper.change),
    };
  }

  private static extra(e: ExtraOutcome): CatalogImportRow {
    return {
      sheet: '',
      row: null,
      key: e.label ? `${e.label} (${e.key ?? ''})` : (e.key ?? ''),
      outcome: e.outcome ?? 'DEACTIVATE',
      changes: [],
    };
  }

  private static change(c: FieldChange): CatalogFieldChange {
    return {
      column: c.column ?? '',
      oldValue: c.oldValue ?? null,
      newValue: c.newValue ?? null,
    };
  }

  private static cellError(e: CatalogCellErrorResponse): CatalogCellError {
    return {
      sheet: e.sheet ?? '',
      row: e.row ?? null,
      column: e.column ?? '',
      columnLetter: e.columnLetter ?? '',
      code: e.code ?? '',
      params: e.params ?? {},
    };
  }
}
