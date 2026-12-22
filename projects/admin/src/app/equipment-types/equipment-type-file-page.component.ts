import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { EquipmentTypeStore, Labels, PageHeaderComponent } from '@bikerental/shared';
import { CatalogFileConfig } from '../catalog-file/catalog-file.model';
import { CatalogFilePanelComponent } from '../catalog-file/catalog-file-panel.component';
import { EquipmentTypeCatalogFileService } from './equipment-type-catalog-file.service';

@Component({
  selector: 'app-equipment-type-file-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageHeaderComponent, CatalogFilePanelComponent],
  template: `
    <app-page-header [title]="Labels.ImpexPageTitle" (back)="goBack()" />
    <app-catalog-file-panel [config]="config" />
  `,
})
export class EquipmentTypeFilePageComponent {
  protected readonly Labels = Labels;

  private readonly router = inject(Router);
  private readonly files = inject(EquipmentTypeCatalogFileService);
  private readonly types = inject(EquipmentTypeStore);

  protected readonly config: CatalogFileConfig = {
    catalogName: Labels.ImpexEquipmentTypesCatalog,
    fieldLabels: {
      slug: Labels.Slug,
      name: Labels.Name,
      description: Labels.Description,
    },
    downloadTemplate: () => this.files.template(),
    downloadExport: () => this.files.export(),
    import: (file, mode) =>
      this.files.importFile(file, mode).pipe(
        tap((report) => {
          if (report.mode === 'COMMIT' && report.applied) this.types.load().subscribe();
        }),
      ),
  };

  protected goBack(): void {
    void this.router.navigate(['/equipment-types']);
  }
}
