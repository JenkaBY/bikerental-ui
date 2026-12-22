import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { from, Observable } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { api, readBlobError, rethrow, suppressErrorNotification } from '@bikerental/shared';
import { CatalogFileDownload } from './catalog-file.model';
import { CatalogFileMapper } from './catalog-file.mapper';

@Injectable({ providedIn: 'root' })
export class CatalogFileDownloadService {
  private readonly http = inject(HttpClient);
  private readonly basePath = inject(api.BASE_PATH_DEFAULT);

  download(resourcePath: string, fallbackName: string): Observable<CatalogFileDownload> {
    return this.http
      .get(`${this.basePath}/api/${resourcePath}`, {
        observe: 'response',
        responseType: 'blob',
        context: suppressErrorNotification().set(api.CLIENT_CONTEXT_TOKEN_DEFAULT, 'default'),
      })
      .pipe(
        map((res) => CatalogFileMapper.downloadFromResponse(res, fallbackName)),
        catchError((err: unknown) => from(readBlobError(err)).pipe(switchMap(rethrow))),
      );
  }
}
