import { Routes } from '@angular/router';
import {
  authGuard,
  ChangePasswordComponent,
  ForbiddenComponent,
  mustChangePasswordGuard,
  platformManagerGuard,
  SignedOutComponent,
} from '@bikerental/shared';
import { PlatformLayoutComponent } from './layout/platform-layout.component';

export const routes: Routes = [
  { path: 'forbidden', component: ForbiddenComponent },
  { path: 'signed-out', component: SignedOutComponent },
  {
    path: 'client/registration',
    loadComponent: () =>
      import('./registration/client-registration.component').then(
        (m) => m.ClientRegistrationComponent,
      ),
  },
  { path: 'change-password', component: ChangePasswordComponent, canActivate: [authGuard] },
  {
    path: 'downloads/:token',
    canActivate: [authGuard, mustChangePasswordGuard],
    loadComponent: () => import('@bikerental/shared').then((m) => m.FileDownloadPageComponent),
  },
  {
    path: 'password',
    loadComponent: () =>
      import('./link/password-link.component').then((m) => m.PasswordLinkComponent),
  },
  {
    path: 'temporary-password',
    loadComponent: () =>
      import('./temporary-password/temporary-password.component').then(
        (m) => m.TemporaryPasswordComponent,
      ),
  },
  {
    path: 'link-invalid',
    loadComponent: () =>
      import('./link/link-invalid.component').then((m) => m.LinkInvalidComponent),
  },
  {
    path: '',
    component: PlatformLayoutComponent,
    canActivate: [authGuard, mustChangePasswordGuard, platformManagerGuard],
    children: [
      { path: '', redirectTo: 'managers', pathMatch: 'full' },
      {
        path: 'managers',
        loadComponent: () =>
          import('./managers/managers-list.component').then((m) => m.ManagersListComponent),
      },
      {
        path: 'clients',
        loadComponent: () =>
          import('./clients/clients-list.component').then((m) => m.ClientsListComponent),
      },
      {
        path: 'clients/registration',
        loadComponent: () =>
          import('./clients/client-register.component').then((m) => m.ClientRegisterComponent),
      },
      {
        path: 'clients/:slug',
        loadComponent: () =>
          import('./clients/client-details.component').then((m) => m.ClientDetailsComponent),
      },
      {
        path: 'clients/:slug/points',
        loadComponent: () =>
          import('./clients/client-points.component').then((m) => m.ClientPointsComponent),
      },
      {
        path: 'clients/:slug/restore',
        loadComponent: () =>
          import('./clients/restore/restore-runbook.component').then(
            (m) => m.RestoreRunbookComponent,
          ),
      },
      {
        path: 'clients/:slug/rebuilds/:rebuildId',
        loadComponent: () =>
          import('./clients/rebuild-details.component').then((m) => m.RebuildDetailsComponent),
      },
      {
        path: 'recounts',
        loadComponent: () =>
          import('./recounts/recounts-list.component').then((m) => m.RecountsListComponent),
      },
      {
        path: 'recounts/:recountId',
        loadComponent: () =>
          import('./recounts/recount-details.component').then((m) => m.RecountDetailsComponent),
      },
      {
        path: 'catalog-transfers',
        loadComponent: () =>
          import('./catalog-transfers/catalog-transfers-list.component').then(
            (m) => m.CatalogTransfersListComponent,
          ),
      },
      {
        path: 'settings',
        loadChildren: () =>
          import('./settings/platform-settings.routes').then((m) => m.PLATFORM_SETTINGS_ROUTES),
      },
      {
        path: 'profile',
        loadChildren: () => import('@bikerental/shared').then((m) => m.PROFILE_SETTINGS_ROUTES),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
