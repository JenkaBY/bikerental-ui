import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {
  BusinessSettingHistoryStore,
  BusinessSettingsStore,
  Labels,
  PointAdminStore,
  SegmentedTabsComponent,
  SETTING_EDIT_STORE,
} from '@bikerental/shared';
import type { SegmentTab } from '@bikerental/shared';

@Component({
  selector: 'app-business-settings-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    BusinessSettingsStore,
    BusinessSettingHistoryStore,
    PointAdminStore,
    { provide: SETTING_EDIT_STORE, useExisting: BusinessSettingsStore },
  ],
  imports: [RouterOutlet, SegmentedTabsComponent],
  template: `
    <div class="px-4 pb-4 page-content">
      <p class="text-sm text-slate-500 mb-3">{{ Labels.BusinessSettingsSubtitle }}</p>
      <div class="mb-3">
        <app-segmented-tabs [tabs]="tabs" linkMode />
      </div>
      <router-outlet />
    </div>
  `,
})
export class BusinessSettingsPageComponent {
  protected readonly Labels = Labels;
  protected readonly tabs: SegmentTab[] = [
    { id: 'values', label: Labels.BusinessSettingsTabSettings, icon: 'tune' },
    { id: 'history', label: Labels.BusinessSettingsTabHistory, icon: 'history' },
  ];
}
