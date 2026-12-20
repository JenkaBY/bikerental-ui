import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  api,
  CatalogFileDownload,
  CatalogFileMapper,
  CatalogImportMode,
  CatalogImportReport,
  suppressErrorNotification,
  toIsoDate,
} from '@bikerental/shared';
import { CatalogFileDownloadService } from '../catalog-file/catalog-file-download.service';

@Injectable({ providedIn: 'root' })
export class CustomerCatalogFileService {
  private readonly api = inject(api.CustomersService);
  private readonly files = inject(CatalogFileDownloadService);

  template(): Observable<CatalogFileDownload> {
    return this.files.download('customers/templates', 'customers-template.xlsx');
  }

  export(): Observable<CatalogFileDownload> {
    return this.files.download(
      'customers/exports',
      `customers-export-${toIsoDate(new Date())}.xlsx`,
    );
  }

  importFile(file: File, mode: CatalogImportMode): Observable<CatalogImportReport> {
    return this.api
      .importFile(file, mode, 'body', { context: suppressErrorNotification() })
      .pipe(map(CatalogFileMapper.reportFromResponse));
  }
}
