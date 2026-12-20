import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import {
  CATALOG_TRANSFER_ACTIONS,
  CATALOG_TRANSFER_CATALOGS,
  CATALOG_TRANSFER_OUTCOMES,
  Labels,
} from '@bikerental/shared';
import type { CatalogTransferFilter } from '@bikerental/shared';
import {
  catalogLabel,
  TRANSFER_ACTION_LABELS,
  TRANSFER_OUTCOME_LABELS,
} from './catalog-transfer-labels';

@Component({
  selector: 'app-catalog-transfers-filter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideNativeDateAdapter()],
  imports: [
    MatButtonModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './catalog-transfers-filter.component.html',
})
export class CatalogTransfersFilterComponent {
  readonly filter = input.required<CatalogTransferFilter>();
  readonly filterChange = output<Partial<CatalogTransferFilter>>();
  readonly resetFilters = output<void>();

  protected readonly Labels = Labels;
  protected readonly catalogs = CATALOG_TRANSFER_CATALOGS;
  protected readonly actions = CATALOG_TRANSFER_ACTIONS;
  protected readonly outcomes = CATALOG_TRANSFER_OUTCOMES;
  protected readonly actionLabels = TRANSFER_ACTION_LABELS;
  protected readonly outcomeLabels = TRANSFER_OUTCOME_LABELS;
  protected readonly catalogLabel = catalogLabel;

  protected readonly hasFilter = computed(() => {
    const f = this.filter();
    return !!(f.business || f.catalog || f.action || f.outcome || f.from || f.to);
  });

  protected onBusiness(value: string): void {
    if (value.trim() !== this.filter().business) this.filterChange.emit({ business: value.trim() });
  }
}
