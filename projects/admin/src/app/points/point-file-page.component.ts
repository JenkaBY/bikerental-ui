import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Labels, PageHeaderComponent } from '@bikerental/shared';
import { CatalogFileConfig } from '../catalog-file/catalog-file.model';
import { CatalogFilePanelComponent } from '../catalog-file/catalog-file-panel.component';
import { RentalPointCatalogFileService } from './rental-point-catalog-file.service';

@Component({
  selector: 'app-point-file-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageHeaderComponent, CatalogFilePanelComponent],
  template: `
    <app-page-header [title]="Labels.ImpexPointsPageTitle" (back)="goBack()" />
    <app-catalog-file-panel [config]="config" />
  `,
})
export class PointFilePageComponent {
  protected readonly Labels = Labels;

  private readonly router = inject(Router);
  private readonly files = inject(RentalPointCatalogFileService);

  protected readonly config: CatalogFileConfig = {
    catalogName: Labels.ImpexPointsCatalog,
    fieldLabels: {
      slug: Labels.Slug,
      name: Labels.Name,
      country: Labels.ImpexColCountry,
      city: Labels.ImpexColCity,
      street: Labels.ImpexColStreet,
      time_zone: Labels.ImpexColTimeZone,
      primary_phone: Labels.ImpexColPrimaryPhone,
      additional_phone: Labels.ImpexColAdditionalPhone,
      email: Labels.Email,
      status: Labels.Status,
    },
    downloadTemplate: () => this.files.template(),
    downloadExport: () => this.files.export(),
    import: (file, mode) => this.files.importFile(file, mode),
  };

  protected goBack(): void {
    void this.router.navigate(['/points']);
  }
}
