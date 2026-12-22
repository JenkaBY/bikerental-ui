import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Labels, PageHeaderComponent } from '@bikerental/shared';
import { CatalogFileConfig } from '../catalog-file/catalog-file.model';
import { CatalogFilePanelComponent } from '../catalog-file/catalog-file-panel.component';
import { CustomerCatalogFileService } from './customer-catalog-file.service';

@Component({
  selector: 'app-customer-file-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageHeaderComponent, CatalogFilePanelComponent],
  template: `
    <app-page-header [title]="Labels.ImpexCustomersPageTitle" (back)="goBack()" />
    <app-catalog-file-panel [config]="config" />
  `,
})
export class CustomerFilePageComponent {
  protected readonly Labels = Labels;

  private readonly router = inject(Router);
  private readonly files = inject(CustomerCatalogFileService);

  protected readonly config: CatalogFileConfig = {
    catalogName: Labels.ImpexCustomersCatalog,
    fieldLabels: {
      phone: Labels.Phone,
      first_name: Labels.FirstName,
      last_name: Labels.LastName,
      email: Labels.Email,
      birth_date: Labels.BirthDate,
      comments: Labels.Comments,
    },
    downloadTemplate: () => this.files.template(),
    downloadExport: () => this.files.export(),
    import: (file, mode) => this.files.importFile(file, mode),
  };

  protected goBack(): void {
    void this.router.navigate(['/customers']);
  }
}
