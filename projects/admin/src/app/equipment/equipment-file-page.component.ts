import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Labels, PageHeaderComponent } from '@bikerental/shared';
import { CatalogFileConfig } from '../catalog-file/catalog-file.model';
import { CatalogFilePanelComponent } from '../catalog-file/catalog-file-panel.component';
import { EquipmentCatalogFileService } from './equipment-catalog-file.service';

@Component({
  selector: 'app-equipment-file-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageHeaderComponent, CatalogFilePanelComponent],
  template: `
    <app-page-header [title]="Labels.ImpexEquipmentPageTitle" (back)="goBack()" />
    <app-catalog-file-panel [config]="config" />
  `,
})
export class EquipmentFilePageComponent {
  protected readonly Labels = Labels;

  private readonly router = inject(Router);
  private readonly files = inject(EquipmentCatalogFileService);

  protected readonly config: CatalogFileConfig = {
    catalogName: Labels.ImpexEquipmentCatalog,
    fieldLabels: {
      uid: Labels.Uid,
      serial_number: Labels.SerialNumber,
      type_slug: Labels.ImpexColTypeSlug,
      model: Labels.Model,
      commissioned_at: Labels.CommissionedAt,
      condition_slug: Labels.ImpexColConditionSlug,
      condition: Labels.Condition,
      point_slug: Labels.ImpexColPointSlug,
    },
    downloadTemplate: () => this.files.template(),
    downloadExport: () => this.files.export(),
    import: (file, mode) => this.files.importFile(file, mode),
  };

  protected goBack(): void {
    void this.router.navigate(['/equipment']);
  }
}
