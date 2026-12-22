import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatRadioModule } from '@angular/material/radio';
import { Labels, PageHeaderComponent } from '@bikerental/shared';
import { CatalogFileConfig } from '../catalog-file/catalog-file.model';
import { CatalogFilePanelComponent } from '../catalog-file/catalog-file-panel.component';
import { ExistingTariffsPolicy, TariffCatalogFileService } from './tariff-catalog-file.service';

@Component({
  selector: 'app-tariff-file-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageHeaderComponent, CatalogFilePanelComponent, MatRadioModule],
  template: `
    <app-page-header [title]="Labels.ImpexTariffsPageTitle" (back)="goBack()" />
    <app-catalog-file-panel [config]="config()">
      <div catalogOptions class="mt-2 flex flex-col gap-1">
        <span id="existing-tariffs-label" class="text-sm font-semibold">
          {{ Labels.ImpexExistingTariffsTitle }}
        </span>
        <mat-radio-group
          aria-labelledby="existing-tariffs-label"
          class="flex flex-wrap gap-6"
          [value]="policy()"
          (change)="policy.set($event.value)"
        >
          <mat-radio-button value="KEEP">{{ Labels.ImpexExistingTariffsKeep }}</mat-radio-button>
          <mat-radio-button value="DEACTIVATE_OTHERS">
            {{ Labels.ImpexExistingTariffsDeactivate }}
          </mat-radio-button>
        </mat-radio-group>
      </div>
    </app-catalog-file-panel>
  `,
})
export class TariffFilePageComponent {
  protected readonly Labels = Labels;
  protected readonly policy = signal<ExistingTariffsPolicy>('KEEP');

  private readonly router = inject(Router);
  private readonly files = inject(TariffCatalogFileService);

  protected readonly config = computed<CatalogFileConfig>(() => {
    const policy = this.policy();
    return {
      catalogName: Labels.ImpexTariffsCatalog,
      fieldLabels: {
        name: Labels.Name,
        description: Labels.Description,
        equipment_type_slug: Labels.ImpexColTypeSlug,
        pricing_type: Labels.PricingType,
        status: Labels.Status,
        valid_from: Labels.ValidFrom,
        valid_to: Labels.ValidTo,
        first_hour_price: Labels.FirstHourPrice,
        hourly_discount: Labels.HourlyDiscount,
        minimum_hourly_price: Labels.MinimumHourlyPrice,
        hourly_price: Labels.HourlyPrice,
        daily_price: Labels.DailyPrice,
        overtime_hourly_price: Labels.OvertimeHourlyPrice,
        issuance_fee: Labels.IssuanceFee,
        minimum_duration_minutes: Labels.MinimumDurationMinutes,
        minimum_duration_surcharge: Labels.MinimumDurationSurcharge,
      },
      downloadTemplate: () => this.files.template(),
      downloadExport: () => this.files.export(),
      import: (file, mode) => this.files.importFile(file, mode, policy),
    };
  });

  protected goBack(): void {
    void this.router.navigate(['/tariffs']);
  }
}
