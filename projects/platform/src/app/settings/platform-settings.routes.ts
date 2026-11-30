import { Routes } from '@angular/router';

export const PLATFORM_SETTINGS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./platform-settings-page.component').then((m) => m.PlatformSettingsPageComponent),
    children: [
      { path: '', redirectTo: 'values', pathMatch: 'full' },
      {
        path: 'values',
        loadComponent: () =>
          import('./platform-setting-list.component').then((m) => m.PlatformSettingListComponent),
      },
      {
        path: 'history',
        loadComponent: () =>
          import('./platform-setting-changes.component').then(
            (m) => m.PlatformSettingChangesComponent,
          ),
      },
    ],
  },
];
