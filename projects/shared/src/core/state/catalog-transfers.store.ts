import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Observable, of, Subscription } from 'rxjs';
import { catchError, finalize, map, switchMap } from 'rxjs/operators';
import type { CatalogTransferResponse, PageRequest } from '@api-models';
import { ClientsService } from '../api/generated';
import { ApiErrorParser } from '../errors/api-error.parser';
import { ErrorMessageResolver } from '../errors/error-message.resolver';
import { suppressErrorNotification } from '../errors/http-error-context';
import { CatalogTransferMapper } from '../mappers/catalog-transfer.mapper';
import { PageMapper } from '../mappers/page.mapper';
import {
  EMPTY_CATALOG_TRANSFER_FILTER,
  type CatalogTransfer,
  type CatalogTransferFilter,
  type CatalogTransferRow,
} from '../models/catalog-transfer.model';
import type { Page } from '../models';
import { AccountNameResolver } from './account-name.resolver';

interface CatalogTransferPageResponse {
  items?: CatalogTransferResponse[];
  totalItems?: number;
  pageRequest?: PageRequest;
}

interface TransferQuery {
  filter: CatalogTransferFilter;
  pageIndex: number;
  pageSize: number;
}

interface TransferPage {
  rows: CatalogTransferRow[];
  totalItems: number;
}

const EMPTY_PAGE: TransferPage = { rows: [], totalItems: 0 };
const DEFAULT_PAGE_SIZE = 20;

@Injectable()
export class CatalogTransfersStore {
  private readonly service = inject(ClientsService);
  private readonly names = inject(AccountNameResolver);
  private readonly messages = inject(ErrorMessageResolver);

  private readonly _query = signal<TransferQuery>({
    filter: EMPTY_CATALOG_TRANSFER_FILTER,
    pageIndex: 0,
    pageSize: DEFAULT_PAGE_SIZE,
  });
  private readonly _page = signal<TransferPage>(EMPTY_PAGE);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _purging = signal(false);
  private sub?: Subscription;

  readonly rows = computed(() => this._page().rows);
  readonly totalItems = computed(() => this._page().totalItems);
  readonly loading = computed(() => this._loading());
  readonly error = computed(() => this._error());
  readonly purging = computed(() => this._purging());
  readonly filter = computed(() => this._query().filter);
  readonly pageIndex = computed(() => this._query().pageIndex);
  readonly pageSize = computed(() => this._query().pageSize);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.sub?.unsubscribe());
  }

  load(): void {
    this.fetch({ ...this._query(), pageIndex: 0 });
  }

  setFilter(patch: Partial<CatalogTransferFilter>): void {
    this.fetch({ ...this._query(), filter: { ...this.filter(), ...patch }, pageIndex: 0 });
  }

  resetFilter(): void {
    this.fetch({ ...this._query(), filter: EMPTY_CATALOG_TRANSFER_FILTER, pageIndex: 0 });
  }

  setPage(pageIndex: number, pageSize: number): void {
    this.fetch({ ...this._query(), pageIndex, pageSize });
  }

  reload(): void {
    this.fetch(this._query());
  }

  purge(before: Date): Observable<number> {
    this._purging.set(true);
    return this.service
      .purgeCatalogTransfers(before.toISOString(), 'body', {
        context: suppressErrorNotification(),
      })
      .pipe(
        map((r) => r.deleted ?? 0),
        finalize(() => this._purging.set(false)),
      );
  }

  private fetch(query: TransferQuery): void {
    this._query.set(query);
    this._loading.set(true);
    this._error.set(null);
    this.sub?.unsubscribe();
    this.sub = this.service
      .listCatalogTransfers(
        CatalogTransferMapper.toFilterParams(query.filter),
        { page: query.pageIndex, size: query.pageSize },
        'body',
        { context: suppressErrorNotification() },
      )
      .pipe(
        map((response) =>
          PageMapper.fromResponse(
            response as unknown as CatalogTransferPageResponse,
            CatalogTransferMapper.fromResponse,
          ),
        ),
        switchMap((page) => this.withNames(page)),
        catchError((err: unknown) => {
          this._error.set(this.messages.resolve(ApiErrorParser.parse(err)));
          return of<TransferPage | null>(null);
        }),
        finalize(() => this._loading.set(false)),
      )
      .subscribe((page) => {
        if (page) this._page.set(page);
      });
  }

  private withNames(page: Page<CatalogTransfer>): Observable<TransferPage> {
    return this.names.resolve(page.items.map((t) => t.accountId)).pipe(
      map((names) => ({
        rows: page.items.map((transfer) => ({
          transfer,
          accountName: names.get(transfer.accountId) || transfer.accountId,
        })),
        totalItems: page.totalItems,
      })),
    );
  }
}
