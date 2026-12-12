import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { CustomerListStore } from './customer-list.store';
import { CustomersService } from '../api/generated';

describe('CustomerListStore', () => {
  let store: CustomerListStore;

  const mockCustomerSearchResponse = {
    id: '1',
    phone: '+375291234567',
    firstName: 'Ivan',
    lastName: 'Ivanov',
  };

  const customersService = {
    getAll: vi.fn(),
  };

  beforeEach(() => {
    customersService.getAll.mockReset();
    customersService.getAll.mockReturnValue(of([mockCustomerSearchResponse]));

    TestBed.configureTestingModule({
      providers: [CustomerListStore, { provide: CustomersService, useValue: customersService }],
    });

    store = TestBed.inject(CustomerListStore);
  });

  it('should initialize and expose customers and loading signals', async () => {
    await new Promise((r) => setTimeout(r, 20));
    expect(Array.isArray(store.customers())).toBe(true);
    expect(typeof store.loading()).toBe('boolean');
  });

  it('loads the default list on init without a phone filter', async () => {
    await new Promise((r) => setTimeout(r, 20));
    expect(customersService.getAll).toHaveBeenCalledWith(null);
    expect(store.customers()).toHaveLength(1);
  });

  it('keeps the default list for short queries (< 4 chars)', async () => {
    await new Promise((r) => setTimeout(r, 20));
    customersService.getAll.mockClear();
    store.search('123');
    await new Promise((r) => setTimeout(r, 400));
    const calls = customersService.getAll.mock.calls as unknown[][];
    expect(calls.every((c) => c[0] === null)).toBe(true);
  });

  it('searches by phone for queries of 4+ digits', async () => {
    await new Promise((r) => setTimeout(r, 20));
    customersService.getAll.mockClear();
    store.search('1234');
    await new Promise((r) => setTimeout(r, 400));
    expect(customersService.getAll).toHaveBeenCalledWith('1234');
  });
});
