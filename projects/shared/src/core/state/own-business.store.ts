import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { finalize, map, switchMap, tap } from 'rxjs/operators';
import { GeoService } from '../api/geo/geo.service';
import { ClientsService, RequestOptions } from '../api/generated';
import { suppressErrorNotification } from '../errors/http-error-context';
import { ClientMapper } from '../mappers/client.mapper';
import type { Client, ClientDetailsWrite, OwnBusinessWrite } from '../models/client.model';
import type { ClientFormWrite, ClientLocationChoice } from './client-registry.store';
import { GeoLocationLookupStore } from './geo-location-lookup.store';
import { TimeZoneStore } from './time-zone.store';

@Injectable({ providedIn: 'root' })
export class OwnBusinessStore {
  private readonly service = inject(ClientsService);
  private readonly geo = inject(GeoService);
  private readonly geoLookup = inject(GeoLocationLookupStore);
  private readonly timeZones = inject(TimeZoneStore);

  private readonly _business = signal<Client | null>(null);
  private readonly _loading = signal(false);
  private readonly _loadError = signal<unknown>(null);
  private readonly _saving = signal(false);

  readonly business = computed(() => this._business());
  readonly loading = computed(() => this._loading());
  readonly loadError = computed(() => this._loadError());
  readonly saving = computed(() => this._saving());
  readonly closed = computed(() => this._business()?.status === 'CLOSED');

  load(options?: RequestOptions<'json'>): Observable<Client> {
    this._loading.set(true);
    this._loadError.set(null);
    return this.service.getOwnClient('body', options).pipe(
      map(ClientMapper.fromResponse),
      tap({
        next: (business) => {
          this._business.set(business);
          this.timeZones.setBusinessZone(business.timeZone);
          this.geoLookup.ensure([business.businessGeoLocationId]);
        },
        error: (err: unknown) => this._loadError.set(err),
      }),
      finalize(() => this._loading.set(false)),
    );
  }

  updateDetails(
    business: Client,
    write: ClientFormWrite<ClientDetailsWrite>,
    location: ClientLocationChoice,
  ): Observable<Client> {
    const administratorId = business.administratorId ?? '';
    this._saving.set(true);
    return this.resolveLocation(location).pipe(
      switchMap((businessGeoLocationId) =>
        this.put(business, { ...write, businessGeoLocationId, administratorId }),
      ),
      finalize(() => this._saving.set(false)),
    );
  }

  changeAdministrator(business: Client, administratorId: string): Observable<Client> {
    this._saving.set(true);
    return this.put(business, {
      displayName: business.displayName,
      legalName: business.legalName,
      registrationNumber: business.registrationNumber ?? '',
      businessGeoLocationId: business.businessGeoLocationId,
      administratorId,
    }).pipe(finalize(() => this._saving.set(false)));
  }

  private put(business: Client, write: OwnBusinessWrite): Observable<Client> {
    return this.service
      .editOwnClient(ClientMapper.toOwnUpdateRequest(write, business.version), 'body', {
        context: suppressErrorNotification(),
      })
      .pipe(
        map(ClientMapper.fromResponse),
        tap((updated) => this._business.set(updated)),
      );
  }

  private resolveLocation(location: ClientLocationChoice): Observable<number> {
    if (location.unchangedId !== null) return of(location.unchangedId);
    return this.geo.saveLocation(location.write, { context: suppressErrorNotification() }).pipe(
      tap((saved) => this.geoLookup.put(saved)),
      map((saved) => saved.id),
    );
  }
}
