import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {
  Labels,
  PlatformSettingChangesStore,
  PlatformSettingsStore,
  SegmentedTabsComponent,
  SETTING_EDIT_STORE,
} from '@bikerental/shared';
import type { SegmentTab } from '@bikerental/shared';

@Component({
  selector: 'app-platform-settings-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    PlatformSettingsStore,
    PlatformSettingChangesStore,
    { provide: SETTING_EDIT_STORE, useExisting: PlatformSettingsStore },
  ],
  imports: [RouterOutlet, SegmentedTabsComponent],
  template: `
    <div class="px-4 pb-4 page-content">
      <div class="mb-3">
        <app-segmented-tabs [tabs]="tabs" linkMode />
      </div>
      <router-outlet />
    </div>
  `,
})
export class PlatformSettingsPageComponent {
  protected readonly Labels = Labels;
  protected readonly tabs: SegmentTab[] = [
    { id: 'values', label: Labels.BusinessSettingsTabSettings, icon: 'tune' },
    { id: 'history', label: Labels.BusinessSettingsTabHistory, icon: 'history' },
  ];
}
