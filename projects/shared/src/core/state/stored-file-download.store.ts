import { computed, DestroyRef, DOCUMENT, inject, Injectable, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { from, Observable, of, Subscription, throwError } from 'rxjs';
import { catchError, finalize, map, switchMap } from 'rxjs/operators';
import { StoredFilesService } from '../api/generated';
import type { ApiError } from '../errors/api-error.model';
import { ApiErrorParser } from '../errors/api-error.parser';
import { suppressErrorNotification } from '../errors/http-error-context';
import { ClientExportMapper } from '../mappers/client-export.mapper';
import type { StoredFileDownload } from '../models/client-export.model';

@Injectable()
export class StoredFileDownloadStore {
  private readonly service = inject(StoredFilesService);
  private readonly document = inject(DOCUMENT);

  private readonly _token = signal<string | null>(null);
  private readonly _file = signal<StoredFileDownload | null>(null);
  private readonly _loading = signal(false);
  private readonly _downloading = signal(false);
  private readonly _error = signal<ApiError | null>(null);
  private sub?: Subscription;

  readonly file = computed(() => this._file());
  readonly loading = computed(() => this._loading());
  readonly downloading = computed(() => this._downloading());
  readonly error = computed(() => this._error());

  constructor() {
    inject(DestroyRef).onDestroy(() => this.sub?.unsubscribe());
  }

  load(token: string): void {
    this._token.set(token);
    this._file.set(null);
    this._error.set(null);
    this._loading.set(true);
    this.sub?.unsubscribe();
    this.sub = this.service
      .describeStoredFileDownload(token, 'body', { context: suppressErrorNotification() })
      .pipe(
        map(ClientExportMapper.fromDownloadResponse),
        catchError((err: unknown) => {
          this._error.set(ApiErrorParser.parse(err));
          return of(null);
        }),
        finalize(() => this._loading.set(false)),
      )
      .subscribe((file) => this._file.set(file));
  }

  reload(): void {
    const token = this._token();
    if (token) this.load(token);
  }

  download(): Observable<void> {
    const token = this._token();
    const file = this._file();
    if (!token || !file) return of(undefined);
    this._downloading.set(true);
    return this.service
      .downloadStoredFile(token, 'body', { context: suppressErrorNotification() })
      .pipe(
        map((blob: Blob) => this.save(blob, file)),
        catchError((err: unknown) => from(readBlobError(err)).pipe(switchMap(rethrow))),
        finalize(() => this._downloading.set(false)),
      );
  }

  private save(blob: Blob, file: StoredFileDownload): void {
    const url = URL.createObjectURL(blob);
    const anchor = this.document.createElement('a');
    anchor.href = url;
    anchor.download = file.fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  }
}

async function readBlobError(err: unknown): Promise<unknown> {
  if (!(err instanceof HttpErrorResponse) || !(err.error instanceof Blob)) return err;
  try {
    const body: unknown = JSON.parse(await err.error.text());
    return new HttpErrorResponse({
      error: body,
      headers: err.headers,
      status: err.status,
      statusText: err.statusText,
      url: err.url ?? undefined,
    });
  } catch {
    return err;
  }
}

function rethrow(err: unknown): Observable<never> {
  return throwError(() => err);
}
