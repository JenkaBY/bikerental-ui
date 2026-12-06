import { inject, Injectable } from '@angular/core';
import { forkJoin, Observable, of, throwError } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { GeographyService, RequestOptions } from '../generated';
import type {
  CityRequest,
  CityResponse,
  CountryResponse,
  CountryTimeZoneResponse,
  LocationRequest,
  LocationResponse,
  PageCityResponse,
} from '@api-models';
import { GeoMapper } from '../../mappers/geo.mapper';
import {
  GEO_CITY_PAGE_SIZE,
  GEO_LOCATIONS_BATCH_MAX,
  type GeoCity,
  type GeoCountry,
  type GeoCountryTimeZone,
  type GeoLocation,
  type GeoLocationWrite,
} from '../../models/geo.model';

export class GeoLocationSaveError extends Error {
  constructor(cause: unknown) {
    super('geo location save failed', { cause });
  }
}

@Injectable({ providedIn: 'root' })
export class GeoService {
  protected readonly api = inject(GeographyService);

  countries(query?: string): Observable<GeoCountry[]> {
    return this.searchCountriesRequest(query?.trim() || undefined).pipe(
      map((items) => items.map(GeoMapper.countryFromResponse)),
    );
  }

  cities(countryCode: string, query?: string): Observable<GeoCity[]> {
    return this.searchCitiesRequest(countryCode, query?.trim() || undefined).pipe(
      map((page) => (page.items ?? []).map(GeoMapper.cityFromResponse)),
    );
  }

  currencies(countryCode: string): Observable<string[]> {
    return this.api.listPublicCountryCurrencies(countryCode).pipe(map((r) => r.currencies));
  }

  countryTimeZones(countryCode: string): Observable<GeoCountryTimeZone[]> {
    return this.countryTimeZonesRequest(countryCode).pipe(
      map((items) => items.map(GeoMapper.countryTimeZoneFromResponse)),
    );
  }

  location(id: number): Observable<GeoLocation> {
    return this.api.getLocation(id).pipe(map(GeoMapper.locationFromResponse));
  }

  locations(ids: readonly number[]): Observable<GeoLocation[]> {
    const unique = [...new Set(ids)];
    if (unique.length === 0) return of([]);
    const chunks: number[][] = [];
    for (let i = 0; i < unique.length; i += GEO_LOCATIONS_BATCH_MAX) {
      chunks.push(unique.slice(i, i + GEO_LOCATIONS_BATCH_MAX));
    }
    return forkJoin(chunks.map((chunk) => this.api.getLocations(chunk))).pipe(
      map((pages) => pages.flat().map(GeoMapper.locationFromResponse)),
    );
  }

  saveLocation(write: GeoLocationWrite, options?: RequestOptions<'json'>): Observable<GeoLocation> {
    return this.resolveCity(write.countryCode, write.city, options).pipe(
      switchMap((city) =>
        this.createLocationRequest(
          GeoMapper.toLocationRequest(write.countryCode, city.id, write.street),
          options,
        ),
      ),
      map(GeoMapper.locationFromResponse),
      catchError((err: unknown) => throwError(() => new GeoLocationSaveError(err))),
    );
  }

  private resolveCity(
    countryCode: string,
    city: GeoCity | string,
    options?: RequestOptions<'json'>,
  ): Observable<GeoCity> {
    if (typeof city !== 'string') return of(city);
    return this.createCityRequest(countryCode, { name: city.trim() }, options).pipe(
      map(GeoMapper.cityFromResponse),
    );
  }

  protected searchCountriesRequest(query?: string): Observable<CountryResponse[]> {
    return this.api.searchCountries(query);
  }

  protected searchCitiesRequest(countryCode: string, query?: string): Observable<PageCityResponse> {
    return this.api.searchCities(countryCode, query, 0, GEO_CITY_PAGE_SIZE);
  }

  protected countryTimeZonesRequest(countryCode: string): Observable<CountryTimeZoneResponse[]> {
    return this.api.listCountryTimeZones(countryCode);
  }

  protected createCityRequest(
    countryCode: string,
    request: CityRequest,
    options?: RequestOptions<'json'>,
  ): Observable<CityResponse> {
    return this.api.createCity(countryCode, request, undefined, options);
  }

  protected createLocationRequest(
    request: LocationRequest,
    options?: RequestOptions<'json'>,
  ): Observable<LocationResponse> {
    return this.api.createLocation(request, undefined, options);
  }
}
