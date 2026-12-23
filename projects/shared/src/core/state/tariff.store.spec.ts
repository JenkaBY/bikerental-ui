import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { EquipmentType, PricingType, TariffQuery, TariffStatus, TariffWrite } from '../models';
import { TariffsService } from '../api/generated';
import { EquipmentTypeStore } from './equipment-type.store';
import { PricingTypeStore } from './pricing-type.store';
import { TariffStore } from './tariff.store';

const equipmentType: EquipmentType = {
  slug: 'bike',
  name: 'Bike',
  description: 'Bike type',
  isForSpecialTariff: false,
};

const pricingType: PricingType = {
  slug: 'FLAT_HOURLY',
  title: 'Flat hourly',
  description: 'Flat hourly pricing',
};

const initialTariffResponse = {
  id: 1,
  name: 'Initial tariff',
  equipmentType: 'bike',
  pricingType: 'FLAT_HOURLY',
  params: { hourlyPrice: 120 },
  validFrom: '2026-01-01',
  status: 'INACTIVE',
};

const updatedTariffResponse = {
  id: 1,
  name: 'Updated tariff',
  equipmentType: 'bike',
  pricingType: 'FLAT_HOURLY',
  params: { hourlyPrice: 140 },
  validFrom: '2026-01-01',
  status: 'ACTIVE',
};

const write: TariffWrite = {
  name: 'New tariff',
  description: 'New',
  equipmentTypeSlug: 'bike',
  pricingType: 'FLAT_HOURLY',
  params: { hourlyPrice: 100 },
  validFrom: new Date('2026-01-01'),
};

const secondPageQuery: TariffQuery = {
  status: TariffStatus.ACTIVE,
  equipmentTypeSlugs: ['bike', 'scooter'],
  sort: 'equipmentType',
  pageIndex: 1,
  pageSize: 10,
};

describe('TariffStore', () => {
  let store: TariffStore;
  let service: {
    getAllTariffs: ReturnType<typeof vi.fn>;
    createTariff: ReturnType<typeof vi.fn>;
    updateTariff: ReturnType<typeof vi.fn>;
    activateTariff: ReturnType<typeof vi.fn>;
    deactivateTariff: ReturnType<typeof vi.fn>;
  };
  let equipmentTypeStore: { types: ReturnType<typeof vi.fn> };
  let pricingTypeStore: { pricingTypes: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    service = {
      getAllTariffs: vi.fn().mockReturnValue(of({ items: [], totalItems: 0 })),
      createTariff: vi.fn(),
      updateTariff: vi.fn(),
      activateTariff: vi.fn(),
      deactivateTariff: vi.fn(),
    };
    equipmentTypeStore = { types: vi.fn().mockReturnValue([equipmentType]) };
    pricingTypeStore = { pricingTypes: vi.fn().mockReturnValue([pricingType]) };

    TestBed.configureTestingModule({
      providers: [
        TariffStore,
        { provide: TariffsService, useValue: service },
        { provide: EquipmentTypeStore, useValue: equipmentTypeStore },
        { provide: PricingTypeStore, useValue: pricingTypeStore },
      ],
    });

    store = TestBed.inject(TariffStore);
  });

  it('loads tariffs using current paging and lookup stores', () => {
    service.getAllTariffs.mockReturnValue(of({ items: [initialTariffResponse], totalItems: 1 }));

    store.load().subscribe();

    expect(service.getAllTariffs).toHaveBeenCalledWith(
      { status: undefined, equipmentType: [] },
      { page: 0, size: 10, sort: ['name,asc'] },
    );
    expect(store.totalItems()).toBe(1);
    expect(store.tariffs()).toEqual([
      expect.objectContaining({
        id: 1,
        name: 'Initial tariff',
        equipmentType,
        pricingType,
        status: TariffStatus.INACTIVE,
        isActive: false,
      }),
    ]);
  });

  it('sets loading true while load request is in flight and resets on completion', () => {
    const subject = new Subject<{ items: (typeof initialTariffResponse)[]; totalItems: number }>();
    service.getAllTariffs.mockReturnValue(subject.asObservable());

    store.load().subscribe();
    expect(store.loading()).toBe(true);

    subject.next({ items: [initialTariffResponse], totalItems: 1 });
    subject.complete();

    expect(store.loading()).toBe(false);
  });

  it('keeps previous tariff state when load fails', () => {
    service.getAllTariffs.mockReturnValue(of({ items: [initialTariffResponse], totalItems: 1 }));
    store.load().subscribe();

    service.getAllTariffs.mockReturnValue(throwError(() => new Error('fail')));
    store.load().subscribe();

    expect(store.loading()).toBe(false);
    expect(store.tariffs()).toEqual([expect.objectContaining({ id: 1, name: 'Initial tariff' })]);
  });

  it('sends filters, sort and paging and repeats them on refresh', () => {
    service.getAllTariffs.mockReturnValue(of({ items: [initialTariffResponse], totalItems: 11 }));
    const expected = [
      { status: TariffStatus.ACTIVE, equipmentType: ['bike', 'scooter'] },
      { page: 1, size: 10, sort: ['equipmentTypeName,asc', 'name,asc'] },
    ];

    store.load(secondPageQuery).subscribe();
    store.refresh().subscribe();

    expect(service.getAllTariffs.mock.calls).toEqual([expected, expected]);
    expect(store.pageIndex()).toBe(1);
    expect(store.totalItems()).toBe(11);
  });

  it('steps back to the last page when the requested one no longer exists', () => {
    service.getAllTariffs
      .mockReturnValueOnce(of({ items: [], totalItems: 10 }))
      .mockReturnValueOnce(of({ items: [initialTariffResponse], totalItems: 10 }));

    store.load(secondPageQuery).subscribe();

    expect(service.getAllTariffs).toHaveBeenCalledTimes(2);
    expect(service.getAllTariffs.mock.lastCall?.[1]).toMatchObject({ page: 0 });
    expect(store.pageIndex()).toBe(0);
    expect(store.tariffs()).toHaveLength(1);
  });

  it('ignores the response of a superseded request', () => {
    const slow = new Subject<{ items: (typeof initialTariffResponse)[]; totalItems: number }>();
    service.getAllTariffs
      .mockReturnValueOnce(slow)
      .mockReturnValueOnce(of({ items: [updatedTariffResponse], totalItems: 1 }));

    store.load().subscribe();
    store.load({ ...secondPageQuery, pageIndex: 0 }).subscribe();
    slow.next({ items: [initialTariffResponse], totalItems: 1 });

    expect(store.tariffs()).toEqual([expect.objectContaining({ name: 'Updated tariff' })]);
    expect(store.loading()).toBe(false);
  });

  it('reloads all tariffs after successful create', () => {
    service.createTariff.mockReturnValue(of(initialTariffResponse));
    service.getAllTariffs.mockReturnValue(of({ items: [updatedTariffResponse], totalItems: 1 }));

    let createdName = '';
    store.create(write).subscribe((created) => {
      createdName = created.name;
    });

    expect(service.createTariff).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'New tariff',
        equipmentTypeSlug: 'bike',
        pricingType: 'FLAT_HOURLY',
      }),
    );
    expect(service.getAllTariffs).toHaveBeenLastCalledWith(
      { status: undefined, equipmentType: [] },
      { page: 0, size: 10, sort: ['name,asc'] },
    );
    expect(createdName).toBe('Initial tariff');
    expect(store.tariffs()).toEqual([
      expect.objectContaining({ id: 1, name: 'Updated tariff', status: TariffStatus.ACTIVE }),
    ]);
  });

  it('update replaces only the matching tariff in local state', () => {
    service.getAllTariffs.mockReturnValue(of({ items: [initialTariffResponse], totalItems: 1 }));
    store.load().subscribe();

    service.updateTariff.mockReturnValue(of(updatedTariffResponse));
    store.update(1, write).subscribe();

    expect(service.updateTariff).toHaveBeenCalledWith(
      1,
      expect.objectContaining({
        name: 'New tariff',
        equipmentTypeSlug: 'bike',
      }),
    );
    expect(store.tariffs()).toEqual([
      expect.objectContaining({ id: 1, name: 'Updated tariff', status: TariffStatus.ACTIVE }),
    ]);
  });

  it('activate and deactivate update tariff status in local state', () => {
    service.getAllTariffs.mockReturnValue(of({ items: [initialTariffResponse], totalItems: 1 }));
    store.load().subscribe();

    service.activateTariff.mockReturnValue(of(updatedTariffResponse));
    store.activate(1).subscribe();
    expect(store.tariffs()[0].status).toBe(TariffStatus.ACTIVE);

    service.deactivateTariff.mockReturnValue(of(initialTariffResponse));
    store.deactivate(1).subscribe();
    expect(store.tariffs()[0].status).toBe(TariffStatus.INACTIVE);
  });

  it('sets saving true while write operations are in flight', () => {
    const createSubject = new Subject<typeof initialTariffResponse>();
    const updateSubject = new Subject<typeof updatedTariffResponse>();
    const activateSubject = new Subject<typeof updatedTariffResponse>();
    const deactivateSubject = new Subject<typeof initialTariffResponse>();

    service.createTariff.mockReturnValue(createSubject.asObservable());
    service.updateTariff.mockReturnValue(updateSubject.asObservable());
    service.activateTariff.mockReturnValue(activateSubject.asObservable());
    service.deactivateTariff.mockReturnValue(deactivateSubject.asObservable());
    service.getAllTariffs.mockReturnValue(of({ items: [initialTariffResponse], totalItems: 1 }));

    store.create(write).subscribe();
    expect(store.saving()).toBe(true);
    createSubject.next(initialTariffResponse);
    createSubject.complete();
    expect(store.saving()).toBe(false);

    store.update(1, write).subscribe();
    expect(store.saving()).toBe(true);
    updateSubject.next(updatedTariffResponse);
    updateSubject.complete();
    expect(store.saving()).toBe(false);

    store.activate(1).subscribe();
    expect(store.saving()).toBe(true);
    activateSubject.next(updatedTariffResponse);
    activateSubject.complete();
    expect(store.saving()).toBe(false);

    store.deactivate(1).subscribe();
    expect(store.saving()).toBe(true);
    deactivateSubject.next(initialTariffResponse);
    deactivateSubject.complete();
    expect(store.saving()).toBe(false);
  });
});

describe('TariffStore — resolveSpecialTariff', () => {
  const specialEquipmentType: EquipmentType = {
    slug: 'special-bike',
    name: 'Special Bike',
    description: 'Special',
    isForSpecialTariff: true,
  };

  const regularEquipmentType: EquipmentType = {
    slug: 'regular-bike',
    name: 'Regular Bike',
    description: 'Regular',
    isForSpecialTariff: false,
  };

  const makeService = (overrides?: Partial<typeof TariffsService.prototype>) => ({
    getAllTariffs: vi.fn(() => of({ items: [], totalItems: 0 })),
    getActiveTariffs: vi.fn(() =>
      of([]),
    ) as unknown as (typeof TariffsService.prototype)['getActiveTariffs'],
    costCalculations: vi.fn(),
    createTariff: vi.fn(),
    updateTariff: vi.fn(),
    activateTariff: vi.fn(),
    deactivateTariff: vi.fn(),
    ...(overrides ?? {}),
  });

  const makeEquipmentTypeStore = (types: EquipmentType[]) => ({
    types: vi.fn(() => types),
    typesForEquipment: vi.fn(() => types.filter((t) => !t.isForSpecialTariff)),
    loading: vi.fn(() => false),
    load: vi.fn(() => of(undefined)),
  });

  const makePricingTypeStore = () => ({
    pricingTypes: vi.fn(() => [
      pricingType,
      { slug: 'SPECIAL', title: 'Special', description: 'Special pricing' } as PricingType,
    ]),
  });

  let store: TariffStore;

  async function setup(
    types: EquipmentType[],
    serviceOverrides?: Partial<typeof TariffsService.prototype>,
  ) {
    await TestBed.configureTestingModule({
      providers: [
        TariffStore,
        { provide: TariffsService, useValue: makeService(serviceOverrides) },
        { provide: EquipmentTypeStore, useValue: makeEquipmentTypeStore(types) },
        { provide: PricingTypeStore, useValue: makePricingTypeStore() },
      ],
    }).compileComponents();
    store = TestBed.inject(TariffStore);
  }

  it('should store specialTariffId when a tariff with isSpecial=true is found for the matching equipment type', async () => {
    await setup([regularEquipmentType, specialEquipmentType], {
      getActiveTariffs: vi.fn(() =>
        of([
          {
            id: 77,
            name: 'Special tariff',
            pricingType: 'SPECIAL',
            equipmentType: 'special-bike',
            params: {},
            validFrom: new Date().toISOString(),
            status: 'ACTIVE',
          },
        ]),
      ),
    } as unknown as Partial<typeof TariffsService.prototype>);

    store.resolveSpecialTariff().subscribe();

    expect(store.specialTariffId()).toBe(77);
  });

  it('should return EMPTY and leave specialTariffId null when no equipment type has isForSpecialTariff=true', async () => {
    await setup([regularEquipmentType]);

    let emitted = false;
    store.resolveSpecialTariff().subscribe({ complete: () => (emitted = true) });

    expect(emitted).toBe(true);
    expect(store.specialTariffId()).toBeNull();
  });

  it('should return EMPTY and leave specialTariffId null when getActiveTariffs errors', async () => {
    await setup([specialEquipmentType], {
      getActiveTariffs: vi.fn(() => throwError(() => new Error('Network error'))),
    } as unknown as Partial<typeof TariffsService.prototype>);

    store.resolveSpecialTariff().subscribe(
      () => void 0,
      () => void 0,
      () => void 0,
    );

    expect(store.specialTariffId()).toBeNull();
  });

  it('should leave specialTariffId null when active tariffs list contains no tariff with isSpecial=true (SPECIAL pricing type)', async () => {
    await setup([specialEquipmentType], {
      getActiveTariffs: vi.fn(() =>
        of([
          {
            id: 10,
            name: 'Flat tariff',
            pricingType: 'FLAT_HOURLY',
            equipmentType: 'special-bike',
            params: {},
            validFrom: new Date().toISOString(),
            status: 'ACTIVE',
          },
        ]),
      ),
    } as unknown as Partial<typeof TariffsService.prototype>);

    store.resolveSpecialTariff().subscribe();

    expect(store.specialTariffId()).toBeNull();
  });
});
