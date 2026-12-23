import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterOutlet } from '@angular/router';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import {
  BusinessSettingHistoryStore,
  BusinessSettingsStore,
  ClientStatusBadgeComponent,
  Labels,
  OwnBusinessStore,
  PointAdminStore,
  SegmentedTabsComponent,
  SETTING_EDIT_STORE,
  suppressErrorNotification,
} from '@bikerental/shared';
import type { SegmentTab } from '@bikerental/shared';

@Component({
  selector: 'app-business-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    BusinessSettingsStore,
    BusinessSettingHistoryStore,
    PointAdminStore,
    { provide: SETTING_EDIT_STORE, useExisting: BusinessSettingsStore },
  ],
  imports: [RouterOutlet, SegmentedTabsComponent, ClientStatusBadgeComponent, MatProgressBarModule],
  template: `
    <div class="px-4 pb-4 page-content">
      @if (store.business(); as business) {
        <div class="flex items-center gap-3 min-w-0">
          <h1 class="m-0 text-lg font-semibold text-slate-800 truncate">
            {{ business.displayName }}
          </h1>
          <app-client-status-badge [status]="business.status" />
        </div>
        <p class="m-0 text-sm text-slate-500 truncate">{{ business.legalName }}</p>
      }
      <p class="text-sm text-slate-500 mt-1 mb-3">{{ Labels.BusinessPageSubtitle }}</p>
      <div class="mb-3">
        <app-segmented-tabs [tabs]="tabs" linkMode />
      </div>
      @if (store.loading()) {
        <mat-progress-bar mode="indeterminate" />
      }
      <router-outlet />
    </div>
  `,
})
export class BusinessPageComponent {
  protected readonly Labels = Labels;
  protected readonly store = inject(OwnBusinessStore);
  protected readonly tabs: SegmentTab[] = [
    { id: 'profile', label: Labels.BusinessTabProfile, icon: 'storefront' },
    { id: 'settings', label: Labels.BusinessSettingsTabSettings, icon: 'tune' },
    { id: 'changes', label: Labels.BusinessTabHistory, icon: 'history' },
    { id: 'history', label: Labels.BusinessTabSettingsHistory, icon: 'manage_history' },
  ];

  constructor() {
    this.store
      .load({ context: suppressErrorNotification() })
      .pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe({ error: () => undefined });
  }
}
