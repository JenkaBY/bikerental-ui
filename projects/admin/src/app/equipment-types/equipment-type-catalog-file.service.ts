import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { api, suppressErrorNotification, toIsoDate } from '@bikerental/shared';
import { CatalogFileDownloadService } from '../catalog-file/catalog-file-download.service';
import { CatalogFileMapper } from '../catalog-file/catalog-file.mapper';
import type {
  CatalogFileDownload,
  CatalogImportMode,
  CatalogImportReport,
} from '../catalog-file/catalog-file.model';

@Injectable({ providedIn: 'root' })
export class EquipmentTypeCatalogFileService {
  private readonly api = inject(api.EquipmentTypesService);
  private readonly files = inject(CatalogFileDownloadService);

  template(): Observable<CatalogFileDownload> {
    return this.files.download('equipment-types/templates', 'equipment-types-template.xlsx');
  }

  export(): Observable<CatalogFileDownload> {
    return this.files.download(
      'equipment-types/exports',
      `equipment-types-export-${toIsoDate(new Date())}.xlsx`,
    );
  }

  importFile(file: File, mode: CatalogImportMode): Observable<CatalogImportReport> {
    return this.api
      .importFile(file, mode, 'body', { context: suppressErrorNotification() })
      .pipe(map(CatalogFileMapper.reportFromResponse));
  }
}
