import { computed, DOCUMENT, inject, Injectable, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { ApiError } from '../errors/api-error.model';
import { ApiErrorParser } from '../errors/api-error.parser';
import { ErrorCode } from '../errors/error-code';
import { ErrorMessageResolver } from '../errors/error-message.resolver';
import { NotificationService } from '../errors/notification.service';
import { CatalogFileMapper } from '../mappers/catalog-file.mapper';
import {
  CATALOG_FILE_MAX_BYTES,
  CatalogFileConfig,
  CatalogFileDownload,
  CatalogFilePhase,
  CatalogImportMode,
  CatalogImportReport,
  CatalogStatusBanner,
} from '../models/catalog-file.model';
import { Labels } from '../../shared/constant/labels';

export type CatalogDownloadKind = 'template' | 'export';

export function catalogFileIdentity(file: File): string {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

@Injectable()
export class CatalogFileStore {
  private readonly document = inject(DOCUMENT);
  private readonly resolver = inject(ErrorMessageResolver);
  private readonly notifications = inject(NotificationService);

  private readonly _config = signal<CatalogFileConfig | null>(null);
  private readonly _file = signal<File | null>(null);
  private readonly _phase = signal<CatalogFilePhase>('idle');
  private readonly _report = signal<CatalogImportReport | null>(null);
  private readonly _checkedFile = signal<string | null>(null);
  private readonly _banner = signal<CatalogStatusBanner | null>(null);
  private readonly _downloading = signal<readonly CatalogDownloadKind[]>([]);
  private readonly _commitCount = signal(0);
  private lastMode: CatalogImportMode = 'DRY_RUN';
  private runId = 0;

  readonly file = this._file.asReadonly();
  readonly phase = this._phase.asReadonly();
  readonly report = this._report.asReadonly();
  readonly banner = this._banner.asReadonly();
  readonly downloading = this._downloading.asReadonly();
  readonly commitCount = this._commitCount.asReadonly();
  readonly busy = computed(() => this._phase() === 'checking' || this._phase() === 'committing');
  readonly canCheck = computed(() => this._file() !== null && !this.busy());
  readonly pendingChanges = computed(() => {
    const totals = this._report()?.totals;
    return totals ? totals.created + totals.updated + totals.removed : 0;
  });
  readonly canLoad = computed(() => {
    const file = this._file();
    return (
      this._phase() === 'clean' &&
      file !== null &&
      catalogFileIdentity(file) === this._checkedFile() &&
      this.pendingChanges() > 0
    );
  });

  configure(config: CatalogFileConfig): void {
    const previous = this._config();
    this._config.set(config);
    if (previous && previous !== config && this._file() && this._phase() !== 'committing') {
      this.run('DRY_RUN', true);
    }
  }

  chooseFile(file: File | null): void {
    if (this.busy()) return;
    this._file.set(file);
    this._phase.set(file ? 'chosen' : 'idle');
    this._report.set(null);
    this._checkedFile.set(null);
    this._banner.set(null);
  }

  check(): void {
    this.run('DRY_RUN');
  }

  load(): void {
    if (this.canLoad()) this.run('COMMIT');
  }

  retry(): void {
    if (this._phase() === 'busy') this.run(this.lastMode);
  }

  dismissBanner(): void {
    this._banner.set(null);
  }

  download(kind: CatalogDownloadKind): Subscription | null {
    const config = this._config();
    if (!config || this._downloading().includes(kind)) return null;
    this._downloading.update((list) => [...list, kind]);
    const request = kind === 'template' ? config.downloadTemplate() : config.downloadExport();
    return request
      .pipe(finalize(() => this._downloading.update((list) => list.filter((k) => k !== kind))))
      .subscribe({
        next: (download) => this.save(download),
        error: (err: unknown) =>
          this.notifications.error(this.resolver.resolveCatalogFile(ApiErrorParser.parse(err))),
      });
  }

  private run(mode: CatalogImportMode, restart = false): void {
    const file = this._file();
    const config = this._config();
    if (!file || !config || (this.busy() && !restart)) return;
    this.lastMode = mode;
    const refusal = precheck(file);
    if (refusal) {
      this.refuse(refusal);
      return;
    }
    this._banner.set(null);
    if (mode === 'DRY_RUN') {
      this._report.set(null);
      this._checkedFile.set(null);
    }
    this._phase.set(mode === 'DRY_RUN' ? 'checking' : 'committing');
    const id = ++this.runId;
    config.import(file, mode).subscribe({
      next: (report) => {
        if (id === this.runId) this.onReport(report, file, mode);
      },
      error: (err: unknown) => {
        if (id === this.runId) this.onError(ApiErrorParser.parse(err), mode);
      },
    });
  }

  private onReport(report: CatalogImportReport, file: File, mode: CatalogImportMode): void {
    this._report.set(report);
    if (report.errors.length > 0) {
      this.markInvalid(report, mode);
      return;
    }
    if (mode === 'COMMIT') {
      this._phase.set('committed');
      this._file.set(null);
      this._checkedFile.set(null);
      this._banner.set(
        success(Labels.impexBannerCommitted(report.totals.created, report.totals.updated), true),
      );
      this._commitCount.update((n) => n + 1);
      return;
    }
    this._phase.set('clean');
    this._checkedFile.set(catalogFileIdentity(file));
    const changes = report.totals.created + report.totals.updated + report.totals.removed;
    this._banner.set(
      success(changes > 0 ? Labels.impexBannerClean(changes) : Labels.ImpexBannerCleanNone, false),
    );
  }

  private onError(error: ApiError, mode: CatalogImportMode): void {
    this._checkedFile.set(null);
    if (error.code === ErrorCode.CATALOG_FILE_ROWS_INVALID) {
      const report = CatalogFileMapper.reportFromProblem(error.raw);
      if (report) {
        this.markInvalid(report, mode);
        return;
      }
    }
    if (error.code === ErrorCode.CATALOG_FILE_BUSY) {
      this._phase.set('busy');
      this._banner.set({
        severity: 'warn',
        text: Labels.ImpexBannerBusy,
        retryable: true,
        dismissible: false,
      });
      return;
    }
    this.refuse(error);
  }

  private markInvalid(report: CatalogImportReport, mode: CatalogImportMode): void {
    this._report.set(report);
    this._phase.set('invalid');
    this._banner.set({
      severity: 'error',
      text:
        mode === 'COMMIT'
          ? Labels.ImpexBannerInvalidAfterLoad
          : Labels.impexBannerInvalid(report.errors.length),
      retryable: false,
      dismissible: false,
    });
  }

  private refuse(error: ApiError): void {
    this._report.set(null);
    this._phase.set('refused');
    this._banner.set({
      severity: 'error',
      text: this.refusalText(error),
      retryable: false,
      dismissible: false,
    });
  }

  private refusalText(error: ApiError): string {
    if (error.code === ErrorCode.CATALOG_FILE_WRONG_CATALOG) {
      return Labels.impexWrongCatalog(this._config()?.catalogName ?? '');
    }
    return this.resolver.resolveCatalogFile(error);
  }

  private save(download: CatalogFileDownload): void {
    const url = URL.createObjectURL(download.blob);
    const anchor = this.document.createElement('a');
    anchor.href = url;
    anchor.download = download.fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  }
}

function success(text: string, dismissible: boolean): CatalogStatusBanner {
  return { severity: 'success', text, retryable: false, dismissible };
}

function precheck(file: File): ApiError | null {
  if (!/\.xlsx$/i.test(file.name)) {
    return refusal(ErrorCode.CATALOG_FILE_UNSUPPORTED_FORMAT, 415, {});
  }
  if (file.size > CATALOG_FILE_MAX_BYTES) {
    return refusal(ErrorCode.CATALOG_FILE_TOO_LARGE, 413, { maxBytes: CATALOG_FILE_MAX_BYTES });
  }
  return null;
}

function refusal(code: string, status: number, params: Record<string, unknown>): ApiError {
  return { code, kind: 'domain', status, detail: '', fieldErrors: [], params, raw: null };
}
