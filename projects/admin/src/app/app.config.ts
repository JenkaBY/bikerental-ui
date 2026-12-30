import {
  ApplicationConfig,
  importProvidersFrom,
  inject,
  LOCALE_ID,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeRu from '@angular/common/locales/ru';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { MatNativeDateModule } from '@angular/material/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { catchError, EMPTY, firstValueFrom, tap } from 'rxjs';
import { routes } from './app.routes';
import {
  acceptLanguageInterceptor,
  ALWAYS_CHOOSE_MONEY_POINT,
  apiAuthInterceptor,
  APP_BRAND,
  AuthService,
  BusinessCurrencyStore,
  CurrentPointStore,
  OwnBusinessStore,
  suppressErrorNotification,
  BRAND,
  environment,
  errorInterceptor,
  HealthPollerService,
  LookupInitializerFacade,
  provideDefaultClient,
  provideOidcAuth,
  SESSION_DATA_LOADER,
  SseService,
  SSE_PROVIDER,
  TIME_TRAVEL_STORE_TOKEN,
  TimeTravelStore,
  provideCompactFormFields,
} from '@bikerental/shared';

interface EnvWithBrand {
  brand?: string;
}

const envBrand = (environment as EnvWithBrand).brand ?? BRAND;

export const appConfig: ApplicationConfig = {
  providers: [
    provideCompactFormFields(),
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(
      withInterceptors([acceptLanguageInterceptor, apiAuthInterceptor, errorInterceptor]),
    ),
    provideOidcAuth('bike-rental-admin'),
    importProvidersFrom(MatNativeDateModule),
    provideAppInitializer(() => {
      inject(HealthPollerService);
      registerLocaleData(localeRu, 'ru');
      const auth = inject(AuthService);
      const loadSessionData = inject(SESSION_DATA_LOADER);
      return firstValueFrom(
        auth.checkAuth().pipe(
          tap((result) => {
            if (result.isAuthenticated && !auth.mustChangePassword()) {
              loadSessionData();
            }
          }),
        ),
      ).then(() => undefined);
    }),
    {
      provide: SESSION_DATA_LOADER,
      useFactory: () => {
        const auth = inject(AuthService);
        const lookupFacade = inject(LookupInitializerFacade);
        const currency = inject(BusinessCurrencyStore);
        const points = inject(CurrentPointStore);
        const business = inject(OwnBusinessStore);
        return () => {
          if (!auth.isAdmin()) return;
          lookupFacade.init({ loadEquipmentType: true, loadPricingType: true }).subscribe();
          currency.load();
          points
            .load()
            .pipe(catchError(() => EMPTY))
            .subscribe();
          business
            .load({ context: suppressErrorNotification() })
            .pipe(catchError(() => EMPTY))
            .subscribe();
        };
      },
    },
    { provide: LOCALE_ID, useValue: environment.defaultLocale },
    { provide: APP_BRAND, useValue: envBrand },
    { provide: ALWAYS_CHOOSE_MONEY_POINT, useValue: true },
    provideDefaultClient({ basePath: environment.apiUrl }),
    {
      provide: TIME_TRAVEL_STORE_TOKEN,
      useFactory: () => {
        return environment.timeTravelEnabled ? new TimeTravelStore() : null;
      },
    },
    { provide: SSE_PROVIDER, useClass: SseService },
  ],
};
