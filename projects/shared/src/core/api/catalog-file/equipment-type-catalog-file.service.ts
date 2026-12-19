import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { from, Observable } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { EquipmentTypesService } from '../generated';
import { BASE_PATH_DEFAULT, CLIENT_CONTEXT_TOKEN_DEFAULT } from '../generated/tokens';
import { readBlobError, rethrow } from '../../errors/blob-error.util';
import { suppressErrorNotification } from '../../errors/http-error-context';
import { CatalogFileMapper } from '../../mappers/catalog-file.mapper';
import type {
  CatalogFileDownload,
  CatalogImportMode,
  CatalogImportReport,
} from '../../models/catalog-file.model';
import { toIsoDate } from '../../../shared/utils/date.util';

@Injectable({ providedIn: 'root' })
export class EquipmentTypeCatalogFileService {
  private readonly http = inject(HttpClient);
  private readonly basePath = inject(BASE_PATH_DEFAULT);
  private readonly api = inject(EquipmentTypesService);

  template(): Observable<CatalogFileDownload> {
    return this.download('templates', 'equipment-types-template.xlsx');
  }

  export(): Observable<CatalogFileDownload> {
    return this.download('exports', `equipment-types-export-${toIsoDate(new Date())}.xlsx`);
  }

  importFile(file: File, mode: CatalogImportMode): Observable<CatalogImportReport> {
    return this.api
      .importFile(file, mode, 'body', { context: suppressErrorNotification() })
      .pipe(map(CatalogFileMapper.reportFromResponse));
  }

  private download(path: string, fallbackName: string): Observable<CatalogFileDownload> {
    return this.http
      .get(`${this.basePath}/api/equipment-types/${path}`, {
        observe: 'response',
        responseType: 'blob',
        context: EquipmentTypeCatalogFileService.context(),
      })
      .pipe(
        map((res) => CatalogFileMapper.downloadFromResponse(res, fallbackName)),
        catchError((err: unknown) => from(readBlobError(err)).pipe(switchMap(rethrow))),
      );
  }

  private static context(): HttpContext {
    return suppressErrorNotification().set(CLIENT_CONTEXT_TOKEN_DEFAULT, 'default');
  }
}
