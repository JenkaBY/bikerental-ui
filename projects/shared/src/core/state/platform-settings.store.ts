import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { finalize, map, tap } from 'rxjs/operators';
import type { PlatformSettingResponse } from '@api-models';
import { BusinessSettingsService } from '../api/generated';
import { suppressErrorNotification } from '../errors/http-error-context';
import { PlatformSettingMapper } from '../mappers/platform-setting.mapper';
import type { BusinessSetting, BusinessSettingChangeWrite } from '../models';
import type { SettingEditStore } from './setting-edit.store';

interface PlatformSettingsState {
  settings: BusinessSetting[];
  loading: boolean;
  loaded: boolean;
  error: boolean;
  saving: boolean;
  busyKeys: ReadonlySet<string>;
}

@Injectable()
export class PlatformSettingsStore implements SettingEditStore {
  private readonly service = inject(BusinessSettingsService);

  private readonly _state = signal<PlatformSettingsState>({
    settings: [],
    loading: false,
    loaded: false,
    error: false,
    saving: false,
    busyKeys: new Set<string>(),
  });

  readonly settings = computed(() => this._state().settings);
  readonly loading = computed(() => this._state().loading);
  readonly loaded = computed(() => this._state().loaded);
  readonly error = computed(() => this._state().error);
  readonly saving = computed(() => this._state().saving);
  readonly busyKeys = computed(() => this._state().busyKeys);
  readonly byKey = computed(() => new Map(this.settings().map((s) => [s.key, s])));

  load(): void {
    this.patch({ loading: true, error: false });
    this.service
      .listPlatformSettings()
      .pipe(
        map((response) =>
          (response as unknown as PlatformSettingResponse[]).map(
            PlatformSettingMapper.fromResponse,
          ),
        ),
        finalize(() => this.patch({ loading: false })),
      )
      .subscribe({
        next: (settings) => this.patch({ settings, loaded: true }),
        error: () => this.patch({ error: true }),
      });
  }

  ensureLoaded(): void {
    const { loaded, loading } = this._state();
    if (!loaded && !loading) this.load();
  }

  change(key: string, write: BusinessSettingChangeWrite): Observable<BusinessSetting> {
    this.patch({ saving: true });
    return this.service
      .changePlatformSetting(key, PlatformSettingMapper.toChangeRequest(write), undefined, {
        context: suppressErrorNotification(),
      })
      .pipe(
        map(PlatformSettingMapper.fromResponse),
        tap((setting) => this.replace(setting)),
        finalize(() => this.patch({ saving: false })),
      );
  }

  reset(setting: BusinessSetting): Observable<BusinessSetting> {
    this.setBusy(setting.key, true);
    return this.service
      .resetPlatformSetting(setting.key, { expectedVersion: setting.version }, undefined, {
        context: suppressErrorNotification(),
      })
      .pipe(
        map(PlatformSettingMapper.fromResponse),
        tap((updated) => this.replace(updated)),
        finalize(() => this.setBusy(setting.key, false)),
      );
  }

  private replace(setting: BusinessSetting): void {
    this._state.update((s) => ({
      ...s,
      settings: s.settings.map((item) => (item.key === setting.key ? setting : item)),
    }));
  }

  private setBusy(key: string, busy: boolean): void {
    this._state.update((s) => {
      const busyKeys = new Set(s.busyKeys);
      if (busy) {
        busyKeys.add(key);
      } else {
        busyKeys.delete(key);
      }
      return { ...s, busyKeys };
    });
  }

  private patch(partial: Partial<PlatformSettingsState>): void {
    this._state.update((s) => ({ ...s, ...partial }));
  }
}
