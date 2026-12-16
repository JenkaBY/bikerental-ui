import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  OnInit,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import type { PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import {
  formatSettingValue,
  Labels,
  PlatformSettingChangesStore,
  PlatformSettingsStore,
  SETTING_CHANGE_KIND_LABELS,
  settingLabel,
  PaginatorComponent,
  ValueChangePipe,
} from '@bikerental/shared';
import type { PlatformSettingChange, SettingValue } from '@bikerental/shared';

const PAGE_SIZE = 20;

@Component({
  selector: 'app-platform-setting-changes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ValueChangePipe,
    DatePipe,
    MatTableModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSelectModule,
    PaginatorComponent,
    MatProgressBarModule,
  ],
  templateUrl: './platform-setting-changes.component.html',
})
export class PlatformSettingChangesComponent implements OnInit {
  protected readonly Labels = Labels;
  protected readonly store = inject(PlatformSettingChangesStore);
  protected readonly settings = inject(PlatformSettingsStore);
  protected readonly displayedColumns = ['changedAt', 'setting', 'change', 'author'];

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly params = toSignal(this.route.queryParams, { initialValue: {} as Params });

  protected readonly key = computed<string>(() => this.params()['key'] ?? '');
  private readonly page = computed(() => toIndex(this.params()['page'], 0));
  private readonly size = computed(() => Math.min(toIndex(this.params()['size'], PAGE_SIZE), 100));

  constructor() {
    effect(() => {
      this.store.search({
        key: this.key() || undefined,
        pageIndex: this.page(),
        pageSize: this.size() || PAGE_SIZE,
      });
    });
  }

  ngOnInit(): void {
    this.settings.ensureLoaded();
  }

  protected label(key: string): string {
    return settingLabel(key, this.settings.byKey().get(key)?.description ?? key);
  }

  protected kindLabel(change: PlatformSettingChange): string {
    return SETTING_CHANGE_KIND_LABELS[change.changeKind];
  }

  protected format(change: PlatformSettingChange, value: SettingValue | null): string {
    const setting = this.settings.byKey().get(change.key);
    return formatSettingValue(value, setting?.kind ?? 'unknown', setting?.unit ?? null);
  }

  protected newValueOf(change: PlatformSettingChange): SettingValue | null {
    if (change.changeKind !== 'RESET' || change.newValue !== null) return change.newValue;
    return this.settings.byKey().get(change.key)?.installationDefault ?? null;
  }

  protected onKeyChange(key: string): void {
    this.updateUrl({ key: key || null, page: null });
  }

  protected onPageChange(event: PageEvent): void {
    this.updateUrl({
      page: event.pageIndex === 0 ? null : event.pageIndex,
      size: event.pageSize === PAGE_SIZE ? null : event.pageSize,
    });
  }

  private updateUrl(queryParams: Params): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}

function toIndex(raw: unknown, fallback: number): number {
  const value = Number(raw);
  return raw !== undefined && Number.isInteger(value) && value >= 0 ? value : fallback;
}
