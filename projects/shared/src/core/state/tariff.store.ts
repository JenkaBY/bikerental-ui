import { computed, inject, Injectable, signal } from '@angular/core';
import { EMPTY, Observable, of, Subject } from 'rxjs';
import {
  catchError,
  defaultIfEmpty,
  finalize,
  map,
  switchMap,
  takeUntil,
  tap,
} from 'rxjs/operators';
import {
  CostCalculationV2Request,
  CostCalculationResponse,
  CostQuoteResponse,
  TariffsService,
} from '../api/generated';
import { Tariff, TariffQuery, TariffSortKey, TariffWrite } from '../models';
import { TariffMapper } from '../mappers';
import { suppressErrorNotification } from '../errors';
import { EquipmentTypeStore } from './equipment-type.store';
import { PricingTypeStore } from './pricing-type.store';

interface TariffPage {
  items: Tariff[];
  totalItems: number;
}

const DEFAULT_QUERY: TariffQuery = {
  equipmentTypeSlugs: [],
  sort: 'name',
  pageIndex: 0,
  pageSize: 10,
};

const SORT_PARAMS: Record<TariffSortKey, string[]> = {
  name: ['name,asc'],
  equipmentType: ['equipmentTypeName,asc', 'name,asc'],
};

@Injectable({ providedIn: 'root' })
export class TariffStore {
  private service = inject(TariffsService);
  private equipmentTypeStore = inject(EquipmentTypeStore);
  private pricingTypeStore = inject(PricingTypeStore);

  private readonly superseded$ = new Subject<void>();
  private readonly _query = signal<TariffQuery>(DEFAULT_QUERY);
  private readonly _tariffs = signal<Tariff[]>([]);
  private readonly _totalItems = signal(0);
  private readonly _loading = signal(false);
  private readonly _saving = signal(false);

  private readonly _specialTariffId = signal<number | null>(null);

  readonly tariffs = computed(() => this._tariffs());
  readonly totalItems = computed(() => this._totalItems());
  readonly pageIndex = computed(() => this._query().pageIndex);
  readonly pageSize = computed(() => this._query().pageSize);
  readonly loading = computed(() => this._loading());
  readonly saving = computed(() => this._saving());
  readonly specialTariffId = computed(() => this._specialTariffId());

  load(query: TariffQuery = this._query()): Observable<void> {
    const page$ = this.fetchCurrent(query);
    this._loading.set(true);
    return page$.pipe(finalize(() => this._loading.set(false)));
  }

  refresh(): Observable<void> {
    return this.fetchCurrent(this._query());
  }

  private fetchCurrent(query: TariffQuery): Observable<void> {
    this.superseded$.next();
    this._query.set(query);
    return this.fetchPage(query).pipe(
      switchMap((page) => {
        const lastPageIndex = Math.max(Math.ceil(page.totalItems / query.pageSize) - 1, 0);
        if (query.pageIndex <= lastPageIndex) return of(page);
        const lastPage = { ...query, pageIndex: lastPageIndex };
        this._query.set(lastPage);
        return this.fetchPage(lastPage);
      }),
      tap((page) => {
        this._tariffs.set(page.items);
        this._totalItems.set(page.totalItems);
      }),
      map(() => undefined as void),
      catchError(() => EMPTY),
      takeUntil(this.superseded$),
    );
  }

  private fetchPage(query: TariffQuery): Observable<TariffPage> {
    const equipmentTypes = this.equipmentTypeStore.types();
    const pricingTypes = this.pricingTypeStore.pricingTypes();
    return this.service
      .getAllTariffs(
        { status: query.status, equipmentType: [...query.equipmentTypeSlugs] },
        { page: query.pageIndex, size: query.pageSize, sort: SORT_PARAMS[query.sort] },
      )
      .pipe(
        map((response) => ({
          items: (response.items ?? []).map((r) =>
            TariffMapper.fromResponse(r, equipmentTypes, pricingTypes),
          ),
          totalItems: response.totalItems ?? 0,
        })),
      );
  }

  create(write: TariffWrite): Observable<Tariff> {
    this._saving.set(true);
    const equipmentTypes = this.equipmentTypeStore.types();
    const pricingTypes = this.pricingTypeStore.pricingTypes();
    return this.service.createTariff(TariffMapper.toRequest(write)).pipe(
      map((response) => TariffMapper.fromResponse(response, equipmentTypes, pricingTypes)),
      switchMap((created) => {
        return this.load().pipe(
          map(() => created),
          defaultIfEmpty(created),
        );
      }),
      finalize(() => this._saving.set(false)),
    );
  }

  update(id: number, write: TariffWrite): Observable<Tariff> {
    this._saving.set(true);
    const equipmentTypes = this.equipmentTypeStore.types();
    const pricingTypes = this.pricingTypeStore.pricingTypes();
    return this.service.updateTariff(id, TariffMapper.toRequest(write)).pipe(
      map((response) => TariffMapper.fromResponse(response, equipmentTypes, pricingTypes)),
      tap((updated) => {
        this._tariffs.set(this._tariffs().map((t) => (t.id === updated.id ? updated : t)));
      }),
      finalize(() => this._saving.set(false)),
    );
  }

  activate(id: number): Observable<Tariff> {
    this._saving.set(true);
    const equipmentTypes = this.equipmentTypeStore.types();
    const pricingTypes = this.pricingTypeStore.pricingTypes();
    return this.service.activateTariff(id).pipe(
      map((response) => TariffMapper.fromResponse(response, equipmentTypes, pricingTypes)),
      tap((activated) => {
        this._tariffs.set(this._tariffs().map((t) => (t.id === activated.id ? activated : t)));
      }),
      finalize(() => this._saving.set(false)),
    );
  }

  deactivate(id: number): Observable<Tariff> {
    this._saving.set(true);
    const equipmentTypes = this.equipmentTypeStore.types();
    const pricingTypes = this.pricingTypeStore.pricingTypes();
    return this.service.deactivateTariff(id).pipe(
      map((response) => TariffMapper.fromResponse(response, equipmentTypes, pricingTypes)),
      tap((deactivated) => {
        this._tariffs.set(this._tariffs().map((t) => (t.id === deactivated.id ? deactivated : t)));
      }),
      finalize(() => this._saving.set(false)),
    );
  }

  resolveSpecialTariff(): Observable<void> {
    const specialType = this.equipmentTypeStore.types().find((t) => t.isForSpecialTariff);
    if (!specialType) {
      return EMPTY;
    }
    const equipmentTypes = this.equipmentTypeStore.types();
    const pricingTypes = this.pricingTypeStore.pricingTypes();
    return this.service.getActiveTariffs(specialType.slug).pipe(
      tap((responses) => {
        const specialTariff = responses
          .map((r) => TariffMapper.fromResponse(r, equipmentTypes, pricingTypes))
          .find((t) => t.isSpecial);
        this._specialTariffId.set(specialTariff?.id ?? null);
      }),
      map(() => undefined),
      catchError(() => EMPTY),
    );
  }

  calculateCost(request: CostCalculationV2Request): Observable<CostCalculationResponse> {
    return this.service.costCalculations(request);
  }

  createQuote(request: CostCalculationV2Request): Observable<CostQuoteResponse> {
    return this.service.createQuote(request, 'body', { context: suppressErrorNotification() });
  }

  deleteQuote(quoteId: string): Observable<void> {
    return this.service
      .deleteQuote(quoteId, 'body', { context: suppressErrorNotification() })
      .pipe(map(() => undefined as void));
  }
}
