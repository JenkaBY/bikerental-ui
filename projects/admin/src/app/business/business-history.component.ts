import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerInputEvent, MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import type { PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import {
  ADMINISTRATOR_FIELD,
  CLIENT_CHANGE_KIND_LABELS,
  CLIENT_CHANGE_KINDS,
  CLIENT_STATUS_LABELS,
  GeoLocationLookupStore,
  Labels,
  LOCATION_FIELD,
  OwnBusinessHistoryStore,
  PAGE_SIZE_OPTIONS,
  PaginatorComponent,
  parseDate,
  STATUS_FIELD,
  toIsoDate,
  ValueChangePipe,
} from '@bikerental/shared';
import type { ClientChange, ClientChangeKind } from '@bikerental/shared';

const PAGE_SIZE = 20;

const FIELD_LABELS: Readonly<Record<string, string>> = {
  slug: Labels.ClientSlug,
  displayName: Labels.ClientDisplayName,
  legalName: Labels.ClientLegalName,
  registrationNumber: Labels.ClientRegistrationNumber,
  currency: Labels.ClientCurrency,
  timeZone: Labels.ClientTimeZone,
  [LOCATION_FIELD]: Labels.ClientBusinessLocation,
  [STATUS_FIELD]: Labels.BusinessHistoryFieldStatus,
  [ADMINISTRATOR_FIELD]: Labels.BusinessSectionAdministrator,
  exportId: Labels.BusinessHistoryFieldExport,
  failureReference: Labels.BusinessHistoryFieldFailureReference,
};

const STATUS_LABELS: Readonly<Record<string, string>> = CLIENT_STATUS_LABELS;

@Component({
  selector: 'app-business-history',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideNativeDateAdapter(), OwnBusinessHistoryStore],
  imports: [
    DatePipe,
    MatButtonModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    MatSelectModule,
    MatTableModule,
    PaginatorComponent,
    ValueChangePipe,
  ],
  templateUrl: './business-history.component.html',
})
export class BusinessHistoryComponent {
  protected readonly Labels = Labels;
  protected readonly kinds = CLIENT_CHANGE_KINDS;
  protected readonly kindLabels = CLIENT_CHANGE_KIND_LABELS;
  protected readonly displayedColumns = ['changedAt', 'kind', 'fields', 'author'];

  protected readonly store = inject(OwnBusinessHistoryStore);
  private readonly locations = inject(GeoLocationLookupStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly params = toSignal(this.route.queryParams, { initialValue: {} as Params });

  protected readonly kind = computed<ClientChangeKind | undefined>(() =>
    CLIENT_CHANGE_KINDS.find((kind) => kind === this.params()['kind']),
  );
  protected readonly from = computed(() => toDate(this.params()['from']));
  protected readonly to = computed(() => toDate(this.params()['to']));
  protected readonly hasFilter = computed(() => !!(this.kind() || this.from() || this.to()));
  private readonly pageIndex = computed(() => {
    const page = Number(this.params()['page']);
    return Number.isInteger(page) && page > 0 ? page : 0;
  });
  private readonly pageSize = computed(() => {
    const size = Number(this.params()['size']);
    return PAGE_SIZE_OPTIONS.includes(size) ? size : PAGE_SIZE;
  });

  protected readonly rows = computed(() =>
    this.store.changes().map((change) => ({
      change,
      kindLabel: CLIENT_CHANGE_KIND_LABELS[change.kind],
      author: this.authorOf(change),
      fields: change.changes.map((c) => ({
        field: c.field,
        label: FIELD_LABELS[c.field] ?? c.field,
        previousValue: this.format(c.field, c.previousValue),
        newValue: this.format(c.field, c.newValue),
      })),
    })),
  );

  constructor() {
    effect(() =>
      this.store.search({
        kind: this.kind(),
        from: this.from() ?? undefined,
        to: this.to() ?? undefined,
        pageIndex: this.pageIndex(),
        pageSize: this.pageSize(),
      }),
    );
    effect(() =>
      this.locations.ensure(
        this.store
          .changes()
          .flatMap((change) => change.changes)
          .filter((c) => c.field === LOCATION_FIELD)
          .flatMap((c) => [c.previousValue, c.newValue]),
      ),
    );
  }

  protected onKindChange(kind: ClientChangeKind | ''): void {
    this.updateUrl({ kind: kind || null, page: null });
  }

  protected onDateChange(param: 'from' | 'to', event: MatDatepickerInputEvent<Date>): void {
    this.updateUrl({ [param]: event.value ? toIsoDate(event.value) : null, page: null });
  }

  protected clearFilters(): void {
    this.updateUrl({ kind: null, from: null, to: null, page: null });
  }

  protected onPageChange(event: PageEvent): void {
    this.updateUrl({
      page: event.pageIndex || null,
      size: event.pageSize === PAGE_SIZE ? null : event.pageSize,
    });
  }

  private authorOf(change: ClientChange): string {
    return change.changedBy ? this.userName(change.changedBy) : Labels.ClientHistorySystemAuthor;
  }

  private format(field: string, value: string | null): string | null {
    if (value === null) return null;
    if (field === ADMINISTRATOR_FIELD) return this.userName(value);
    if (field === LOCATION_FIELD) return this.locations.describe(value);
    if (field === STATUS_FIELD) return STATUS_LABELS[value] ?? value;
    return value;
  }

  private userName(id: string): string {
    return this.store.userNames().get(id) ?? Labels.BusinessUnknownUser;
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

function toDate(raw: string | undefined): Date | null {
  const date = parseDate(raw);
  return date && !isNaN(date.getTime()) ? date : null;
}
