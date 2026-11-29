import { InjectionToken, Provider } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';

export interface PublicGeoCountry {
  readonly code: string;
  readonly name: string;
}

export interface PublicGeoCity {
  readonly id: number;
  readonly name: string;
}

export interface PublicGeoLocationWrite {
  readonly countryCode: string;
  readonly cityId: number;
}

export interface PublicGeoLookup {
  readonly available: boolean;
  countries(): Observable<PublicGeoCountry[]>;
  cities(countryCode: string): Observable<PublicGeoCity[]>;
  timeZones(countryCode: string): Observable<string[]>;
  currencies(countryCode: string): Observable<string[]>;
  createLocation(write: PublicGeoLocationWrite): Observable<number>;
}

class UnavailablePublicGeoLookup implements PublicGeoLookup {
  readonly available = false;
  countries(): Observable<PublicGeoCountry[]> {
    return of([]);
  }
  cities(): Observable<PublicGeoCity[]> {
    return of([]);
  }
  timeZones(): Observable<string[]> {
    return of([]);
  }
  currencies(): Observable<string[]> {
    return of([]);
  }
  createLocation(): Observable<number> {
    return throwError(() => new Error('Public geo lookup is not available'));
  }
}

const DEV_LOCATION_ID = 8;

class DevPublicGeoLookup implements PublicGeoLookup {
  readonly available = true;
  countries(): Observable<PublicGeoCountry[]> {
    return of([{ code: 'LV', name: 'Latvia' }]);
  }
  cities(): Observable<PublicGeoCity[]> {
    return of([{ id: 456172, name: 'Riga' }]);
  }
  timeZones(): Observable<string[]> {
    return of(['Europe/Riga']);
  }
  currencies(): Observable<string[]> {
    return of(['EUR']);
  }
  createLocation(): Observable<number> {
    return of(DEV_LOCATION_ID);
  }
}

export const PUBLIC_GEO_LOOKUP = new InjectionToken<PublicGeoLookup>('PUBLIC_GEO_LOOKUP', {
  providedIn: 'root',
  factory: () => new UnavailablePublicGeoLookup(),
});

export function provideDevPublicGeoLookup(): Provider {
  return { provide: PUBLIC_GEO_LOOKUP, useClass: DevPublicGeoLookup };
}
