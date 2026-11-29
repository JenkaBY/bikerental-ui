import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import type {
  CityRequest,
  CityResponse,
  CountryResponse,
  CountryTimeZoneResponse,
  LocationRequest,
  LocationResponse,
  PageCityResponse,
} from '@api-models';
import { RequestOptions } from '../generated';
import { GEO_CITY_PAGE_SIZE } from '../../models/geo.model';
import { GeoService } from './geo.service';

@Injectable()
export class PublicGeoService extends GeoService {
  currencies(countryCode: string): Observable<string[]> {
    return this.api.listPublicCountryCurrencies(countryCode).pipe(map((r) => r.currencies));
  }

  protected override searchCountriesRequest(query?: string): Observable<CountryResponse[]> {
    return this.api.searchPublicCountries(query);
  }

  protected override searchCitiesRequest(
    countryCode: string,
    query?: string,
  ): Observable<PageCityResponse> {
    return this.api.searchPublicCities(countryCode, query, 0, GEO_CITY_PAGE_SIZE);
  }

  protected override countryTimeZonesRequest(
    countryCode: string,
  ): Observable<CountryTimeZoneResponse[]> {
    return this.api.listPublicCountryTimeZones(countryCode);
  }

  protected override createCityRequest(
    countryCode: string,
    request: CityRequest,
    options?: RequestOptions<'json'>,
  ): Observable<CityResponse> {
    return this.api.createPublicCity(countryCode, request, undefined, options);
  }

  protected override createLocationRequest(
    request: LocationRequest,
    options?: RequestOptions<'json'>,
  ): Observable<LocationResponse> {
    return this.api.createPublicLocation(request, undefined, options);
  }
}
