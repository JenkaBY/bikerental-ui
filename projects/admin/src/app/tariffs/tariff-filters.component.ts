import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { EquipmentTypeStore, Labels } from '@bikerental/shared';

export type TariffSortKey = 'name' | 'equipmentType';

export interface TariffFilters {
  showInactive: boolean;
  equipmentTypeSlugs: string[];
  sort: TariffSortKey;
}

export const DEFAULT_TARIFF_FILTERS: TariffFilters = {
  showInactive: false,
  equipmentTypeSlugs: [],
  sort: 'name',
};

@Component({
  selector: 'app-tariff-filters',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatFormFieldModule, MatSelectModule, MatSlideToggleModule],
  template: `
    <div class="flex flex-wrap items-center gap-4 py-2">
      <mat-form-field appearance="outline" subscriptSizing="dynamic" class="min-w-64">
        <mat-label>{{ Labels.TariffEquipmentTypeFilter }}</mat-label>
        <mat-select
          multiple
          [value]="filters().equipmentTypeSlugs"
          (selectionChange)="patch({ equipmentTypeSlugs: $event.value })"
        >
          @for (type of types.types(); track type.slug) {
            <mat-option [value]="type.slug">{{ type.name || type.slug }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
      <mat-form-field appearance="outline" subscriptSizing="dynamic" class="min-w-48">
        <mat-label>{{ Labels.TariffSortBy }}</mat-label>
        <mat-select [value]="filters().sort" (selectionChange)="patch({ sort: $event.value })">
          <mat-option value="name">{{ Labels.TariffSortByName }}</mat-option>
          <mat-option value="equipmentType">{{ Labels.TariffSortByEquipmentType }}</mat-option>
        </mat-select>
      </mat-form-field>
      <mat-slide-toggle
        [checked]="filters().showInactive"
        (change)="patch({ showInactive: $event.checked })"
      >
        {{ Labels.TariffShowInactive }}
      </mat-slide-toggle>
    </div>
  `,
})
export class TariffFiltersComponent {
  protected readonly types = inject(EquipmentTypeStore);
  protected readonly Labels = Labels;

  readonly filters = input.required<TariffFilters>();
  readonly filtersChange = output<TariffFilters>();

  protected patch(change: Partial<TariffFilters>): void {
    this.filtersChange.emit({ ...this.filters(), ...change });
  }
}
