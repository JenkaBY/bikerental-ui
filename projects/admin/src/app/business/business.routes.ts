import { Routes } from '@angular/router';

export const BUSINESS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./business-page.component').then((m) => m.BusinessPageComponent),
    children: [
      { path: '', redirectTo: 'profile', pathMatch: 'full' },
      {
        path: 'profile',
        loadComponent: () =>
          import('./profile/business-profile.component').then((m) => m.BusinessProfileComponent),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./business-setting-list.component').then((m) => m.BusinessSettingListComponent),
      },
      {
        path: 'changes',
        loadComponent: () =>
          import('./business-history.component').then((m) => m.BusinessHistoryComponent),
      },
      {
        path: 'history',
        loadComponent: () =>
          import('./business-setting-history.component').then(
            (m) => m.BusinessSettingHistoryComponent,
          ),
      },
    ],
  },
];
