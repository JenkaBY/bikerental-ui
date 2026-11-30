import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, finalize, map, switchMap } from 'rxjs/operators';
import type { PlatformSettingChangeResponse } from '@api-models';
import { BusinessSettingsService, PlatformManagersService } from '../api/generated';
import { suppressErrorNotification } from '../errors/http-error-context';
import { PlatformManagerMapper } from '../mappers/platform-manager.mapper';
import { PlatformSettingMapper } from '../mappers/platform-setting.mapper';
import type { PlatformManager, PlatformSettingChange } from '../models';

export interface PlatformSettingChangesQuery {
  readonly key?: string;
  readonly pageIndex: number;
  readonly pageSize: number;
}

export interface PlatformSettingChangeRow {
  readonly change: PlatformSettingChange;
  readonly author: string;
}

interface ChangePageResponse {
  items?: PlatformSettingChangeResponse[];
  totalItems?: number;
}

interface ChangePage {
  rows: PlatformSettingChangeRow[];
  totalItems: number;
}

const EMPTY_PAGE: ChangePage = { rows: [], totalItems: 0 };

@Injectable()
export class PlatformSettingChangesStore {
  private readonly service = inject(BusinessSettingsService);
  private readonly managersService = inject(PlatformManagersService);

  private readonly _query = signal<PlatformSettingChangesQuery | null>(null);
  private readonly _page = signal<ChangePage>(EMPTY_PAGE);
  private readonly _loading = signal(false);
  private readonly _error = signal(false);

  readonly rows = computed(() => this._page().rows);
  readonly totalItems = computed(() => this._page().totalItems);
  readonly loading = computed(() => this._loading());
  readonly error = computed(() => this._error());
  readonly pageIndex = computed(() => this._query()?.pageIndex ?? 0);
  readonly pageSize = computed(() => this._query()?.pageSize ?? 20);

  search(query: PlatformSettingChangesQuery): void {
    this._query.set(query);
    this.fetch(query);
  }

  reload(): void {
    const query = this._query();
    if (query) this.fetch(query);
  }

  private fetch(query: PlatformSettingChangesQuery): void {
    this._loading.set(true);
    this._error.set(false);
    this.service
      .listPlatformSettingChanges(
        { page: query.pageIndex, size: query.pageSize },
        query.key || undefined,
      )
      .pipe(
        map((response) => response as unknown as ChangePageResponse),
        switchMap((response) => this.withAuthors(response)),
        catchError(() => {
          this._error.set(true);
          return of<ChangePage | null>(null);
        }),
        finalize(() => this._loading.set(false)),
      )
      .subscribe((page) => {
        if (page) this._page.set(page);
      });
  }

  private withAuthors(response: ChangePageResponse): Observable<ChangePage> {
    const changes = (response.items ?? []).map(PlatformSettingMapper.changeFromResponse);
    const managers$ = changes.length
      ? this.managersService
          .listPlatformManagers(undefined, { context: suppressErrorNotification() })
          .pipe(
            map((responses) => responses.map(PlatformManagerMapper.fromResponse)),
            catchError(() => of<PlatformManager[]>([])),
          )
      : of<PlatformManager[]>([]);

    return managers$.pipe(
      map((managers) => {
        const names = new Map(managers.map((m) => [m.id, m.displayName || m.username]));
        return {
          rows: changes.map((change) => ({
            change,
            author: names.get(change.changedBy) || change.changedBy,
          })),
          totalItems: response.totalItems ?? 0,
        };
      }),
    );
  }
}
