import { Routes } from '@angular/router';
import {
  adminGuard,
  authGuard,
  ChangePasswordComponent,
  ForbiddenComponent,
  SignedOutComponent,
  mustChangePasswordGuard,
} from '@bikerental/shared';
import { AdminLayoutComponent } from './layout/admin-layout.component';

export const routes: Routes = [
  { path: 'forbidden', component: ForbiddenComponent },
  { path: 'signed-out', component: SignedOutComponent },
  { path: 'change-password', component: ChangePasswordComponent, canActivate: [authGuard] },
  {
    path: 'downloads/:token',
    canActivate: [authGuard, mustChangePasswordGuard],
    loadComponent: () => import('@bikerental/shared').then((m) => m.FileDownloadPageComponent),
  },
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [authGuard, mustChangePasswordGuard, adminGuard],
    children: [
      { path: '', redirectTo: 'equipment', pathMatch: 'full' },
      {
        path: 'equipment',
        loadComponent: () =>
          import('./equipment/equipment-list.component').then((m) => m.EquipmentListComponent),
      },
      {
        path: 'equipment/file',
        loadComponent: () =>
          import('./equipment/equipment-file-page.component').then(
            (m) => m.EquipmentFilePageComponent,
          ),
      },
      {
        path: 'equipment-types',
        loadComponent: () =>
          import('./equipment-types/equipment-type-list.component').then(
            (m) => m.EquipmentTypeListComponent,
          ),
      },
      {
        path: 'equipment-types/file',
        loadComponent: () =>
          import('./equipment-types/equipment-type-file-page.component').then(
            (m) => m.EquipmentTypeFilePageComponent,
          ),
      },
      {
        path: 'tariffs',
        loadComponent: () =>
          import('./tariffs/tariff-list.component').then((m) => m.TariffListComponent),
      },
      {
        path: 'tariffs/file',
        loadComponent: () =>
          import('./tariffs/tariff-file-page.component').then((m) => m.TariffFilePageComponent),
      },
      {
        path: 'agreements',
        loadComponent: () =>
          import('./agreements/agreement-list.component').then((m) => m.AgreementListComponent),
      },
      {
        path: 'customers',
        loadComponent: () =>
          import('./customers/customer-list.component').then((m) => m.CustomerListComponent),
      },
      {
        path: 'customers/file',
        loadComponent: () =>
          import('./customers/customer-file-page.component').then(
            (m) => m.CustomerFilePageComponent,
          ),
      },
      {
        path: 'customers/:id',
        loadChildren: () => import('@bikerental/shared').then((m) => m.CUSTOMER_PROFILE_ROUTES),
      },
      {
        path: 'rentals',
        loadComponent: () =>
          import('./rentals/rental-history.component').then((m) => m.RentalListComponent),
      },
      {
        path: 'rentals/:id',
        loadComponent: () =>
          import('./rentals/rental-detail-page.component').then((m) => m.RentalDetailPageComponent),
      },
      {
        path: 'transactions',
        loadComponent: () =>
          import('./transactions/transaction-history.component').then(
            (m) => m.TransactionHistoryComponent,
          ),
      },
      {
        path: 'transactions/:id',
        loadComponent: () =>
          import('./transactions/transaction-details-page.component').then(
            (m) => m.TransactionDetailsPageComponent,
          ),
      },
      {
        path: 'damage-reports',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./damage-reports/damage-report-history.component').then(
                (m) => m.DamageReportHistoryComponent,
              ),
          },
          {
            path: ':id',
            loadComponent: () =>
              import('@bikerental/shared').then((m) => m.DamageReportDetailComponent),
          },
        ],
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./users/users-list.component').then((m) => m.UsersListComponent),
      },
      {
        path: 'points',
        loadComponent: () =>
          import('./points/points-page.component').then((m) => m.PointsPageComponent),
      },
      {
        path: 'points/file',
        loadComponent: () =>
          import('./points/point-file-page.component').then((m) => m.PointFilePageComponent),
      },
      {
        path: 'points/:slug',
        loadChildren: () =>
          import('./points/point-detail.routes').then((m) => m.POINT_DETAIL_ROUTES),
      },
      {
        path: 'analytics',
        loadComponent: () =>
          import('./analytics/analytics-page.component').then((m) => m.AnalyticsPageComponent),
      },
      {
        path: 'business',
        loadChildren: () => import('./business/business.routes').then((m) => m.BUSINESS_ROUTES),
      },
      { path: 'business-settings/history', redirectTo: 'business/history' },
      { path: 'business-settings', redirectTo: 'business/settings', pathMatch: 'full' },
      { path: 'business-settings/values', redirectTo: 'business/settings' },
      {
        path: 'usage',
        loadComponent: () =>
          import('./usage/usage-page.component').then((m) => m.UsagePageComponent),
      },
      {
        path: 'exports',
        loadComponent: () =>
          import('./exports/exports-page.component').then((m) => m.ExportsPageComponent),
      },
      {
        path: 'profile',
        loadChildren: () => import('@bikerental/shared').then((m) => m.PROFILE_SETTINGS_ROUTES),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
