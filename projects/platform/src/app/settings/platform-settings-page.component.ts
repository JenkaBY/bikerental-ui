import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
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
  imports: [MatCardModule, RouterOutlet, SegmentedTabsComponent],
  template: `
    <mat-card>
      <mat-card-header>
        <mat-card-title>{{ Labels.PlatformSettingsNavLabel }}</mat-card-title>
        <mat-card-subtitle>{{ Labels.PlatformSettingsSubtitle }}</mat-card-subtitle>
      </mat-card-header>
      <mat-card-content>
        <div class="mb-3">
          <app-segmented-tabs [tabs]="tabs" linkMode />
        </div>
        <router-outlet />
      </mat-card-content>
    </mat-card>
  `,
})
export class PlatformSettingsPageComponent {
  protected readonly Labels = Labels;
  protected readonly tabs: SegmentTab[] = [
    { id: 'values', label: Labels.BusinessSettingsTabSettings, icon: 'tune' },
    { id: 'history', label: Labels.BusinessSettingsTabHistory, icon: 'history' },
  ];
}
