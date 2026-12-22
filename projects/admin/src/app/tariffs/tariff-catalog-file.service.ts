import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { api, suppressErrorNotification, toIsoDate } from '@bikerental/shared';
import {
  CatalogFileDownload,
  CatalogImportMode,
  CatalogImportReport,
} from '../catalog-file/catalog-file.model';
import { CatalogFileMapper } from '../catalog-file/catalog-file.mapper';
import { CatalogFileDownloadService } from '../catalog-file/catalog-file-download.service';

export type ExistingTariffsPolicy = 'KEEP' | 'DEACTIVATE_OTHERS';

@Injectable({ providedIn: 'root' })
export class TariffCatalogFileService {
  private readonly api = inject(api.TariffsService);
  private readonly files = inject(CatalogFileDownloadService);

  template(): Observable<CatalogFileDownload> {
    return this.files.download('tariffs/templates', 'tariffs-template.xlsx');
  }

  export(): Observable<CatalogFileDownload> {
    return this.files.download('tariffs/exports', `tariffs-export-${toIsoDate(new Date())}.xlsx`);
  }

  importFile(
    file: File,
    mode: CatalogImportMode,
    existingTariffs: ExistingTariffsPolicy,
  ): Observable<CatalogImportReport> {
    return this.api
      .importFile(file, mode, existingTariffs, 'body', { context: suppressErrorNotification() })
      .pipe(map(CatalogFileMapper.reportFromResponse));
  }
}
