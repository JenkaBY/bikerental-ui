import { RouterLink } from '@angular/router';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar } from '@angular/material/snack-bar';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Tariff, TariffStatus } from '@ui-models';
import { Labels, PaginatorComponent, TariffStore } from '@bikerental/shared';
import { MatDialog } from '@angular/material/dialog';
import { TariffDialogComponent, TariffDialogData } from './tariff-dialog.component';
import {
  DEFAULT_TARIFF_FILTERS,
  TariffFilters,
  TariffFiltersComponent,
} from './tariff-filters.component';

const DEFAULT_PAGE_SIZE = 10;

@Component({
  selector: 'app-tariff-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    RouterLink,
    CommonModule,
    MatTableModule,
    MatIconModule,
    MatTooltipModule,
    MatButtonModule,
    MatSlideToggleModule,
    PaginatorComponent,
    TariffFiltersComponent,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="px-4 pb-4 page-content">
      <div class="page-actions-bar">
        <button mat-raised-button color="primary" (click)="openCreateDialog()">
          <mat-icon>add</mat-icon>
          <span>{{ Labels.NewTariffButton }}</span>
        </button>
        <a mat-stroked-button routerLink="file">
          <mat-icon>upload_file</mat-icon>
          <span>{{ Labels.ImpexEntryButton }}</span>
        </a>
      </div>
      <app-tariff-filters [filters]="filters()" (filtersChange)="onFilters($event)" />
      @if (loading()) {
        <div class="flex justify-center py-6">
          <mat-progress-spinner mode="indeterminate" diameter="36"></mat-progress-spinner>
        </div>
      }
      @if (!loading() && items().length > 0) {
        <table mat-table [dataSource]="items()" class="min-w-full">
          <!-- Name -->
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef class="bg-slate-50 font-semibold text-slate-700">
              {{ Labels.Name }}
            </th>
            <td mat-cell *matCellDef="let row">{{ row.name }}</td>
          </ng-container>

          <!-- Equipment Type -->
          <ng-container matColumnDef="equipmentType">
            <th mat-header-cell *matHeaderCellDef class="bg-slate-50 font-semibold text-slate-700">
              {{ Labels.EquipmentType }}
            </th>
            <td mat-cell *matCellDef="let row">{{ row.equipmentType.name }}</td>
          </ng-container>

          <!-- Pricing Type -->
          <ng-container matColumnDef="pricingType">
            <th mat-header-cell *matHeaderCellDef class="bg-slate-50 font-semibold text-slate-700">
              {{ Labels.PricingType }}
            </th>
            <td mat-cell *matCellDef="let row">
              {{ row.pricingType.title }}
            </td>
          </ng-container>

          <!-- Valid From -->
          <ng-container matColumnDef="validFrom">
            <th mat-header-cell *matHeaderCellDef class="bg-slate-50 font-semibold text-slate-700">
              {{ Labels.ValidFrom }}
            </th>
            <td mat-cell *matCellDef="let row">{{ row.validFrom | date: 'shortDate' }}</td>
          </ng-container>

          <!-- Valid To -->
          <ng-container matColumnDef="validTo">
            <th mat-header-cell *matHeaderCellDef class="bg-slate-50 font-semibold text-slate-700">
              {{ Labels.ValidTo }}
            </th>
            <td mat-cell *matCellDef="let row">
              {{ row.validTo ? (row.validTo | date: 'shortDate') : '' }}
            </td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef class="bg-slate-50 font-semibold text-slate-700">
              {{ Labels.Status }}
            </th>
            <td
              mat-cell
              *matCellDef="let row"
              [ngClass]="row.isActive ? 'bg-green-100' : 'bg-yellow-100'"
            >
              <mat-slide-toggle
                [checked]="row.isActive"
                (change)="toggleStatus(row)"
                [disabled]="toggling()[row.id]"
                [aria-label]="row.name"
                [class.checked-green]="row.isActive"
              ></mat-slide-toggle>
            </td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th
              mat-header-cell
              *matHeaderCellDef
              class="bg-slate-50 font-semibold text-slate-700"
            ></th>
            <td mat-cell *matCellDef="let row" class="flex gap-2 items-center">
              <button mat-icon-button (click)="openEditDialog(row)" [matTooltip]="Labels.Edit">
                <mat-icon>edit</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns" class="bg-slate-50"></tr>
          <tr
            mat-row
            *matRowDef="let row; columns: displayedColumns"
            [attr.data-row-id]="row.id"
            class="hover:bg-slate-200 transition-colors"
          ></tr>
        </table>
      }

      @if (!loading() && items().length === 0) {
        <div class="text-sm text-slate-500 py-6">
          {{ Labels.TariffsEmptyState }}
        </div>
      }

      <app-paginator
        [length]="totalItems()"
        [pageIndex]="page()"
        [pageSize]="pageSize()"
        (page)="onPage($event)"
      />
    </div>
  `,
})
export class TariffListComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private snackBar = inject(MatSnackBar);
  private store = inject(TariffStore);
  private dialog = inject(MatDialog);

  readonly loading = this.store.loading;
  readonly filters = signal<TariffFilters>(DEFAULT_TARIFF_FILTERS);
  readonly items = this.store.tariffs;
  readonly totalItems = this.store.totalItems;
  readonly page = this.store.pageIndex;
  readonly pageSize = this.store.pageSize;

  toggling = signal<Record<number, boolean>>({});
  protected readonly Labels = Labels;

  displayedColumns = [
    'name',
    'equipmentType',
    'pricingType',
    'validFrom',
    'validTo',
    'status',
    'actions',
  ];

  ngOnInit(): void {
    this.load(0, DEFAULT_PAGE_SIZE);
  }

  onPage(e: PageEvent): void {
    this.load(e.pageIndex, e.pageSize);
  }

  onFilters(filters: TariffFilters): void {
    this.filters.set(filters);
    this.load(0, this.pageSize());
  }

  private load(pageIndex: number, pageSize: number): void {
    const { showInactive, equipmentTypeSlugs, sort } = this.filters();
    this.store
      .load({
        status: showInactive ? undefined : TariffStatus.ACTIVE,
        equipmentTypeSlugs,
        sort,
        pageIndex,
        pageSize,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  private refresh(): void {
    this.store.refresh().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }

  openCreateDialog(): void {
    this.dialog
      .open(TariffDialogComponent, {
        data: {} as TariffDialogData,
        width: '680px',
      })
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.snackBar.open(Labels.Saved, Labels.Close, { duration: 3000 });
        }
      });
  }

  openEditDialog(tariff: Tariff): void {
    this.dialog
      .open(TariffDialogComponent, {
        data: { tariff } as TariffDialogData,
        width: '680px',
      })
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (result) {
          this.refresh();
          this.snackBar.open(Labels.Saved, Labels.Close, { duration: 3000 });
        }
      });
  }

  toggleStatus(row: Tariff) {
    if (!row || row.id == null) return;
    const id = row.id;

    this.toggling.update((s) => ({ ...s, [id]: true }));

    const call$ = row.isActive ? this.store.deactivate(id) : this.store.activate(id);
    call$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.refresh();
        this.snackBar.open(Labels.StatusChanged ?? Labels.Close, Labels.Close, { duration: 3000 });
        this.toggling.update((s) => ({ ...s, [id]: false }));
      },
      error: (err) => {
        const msg = err?.message ?? Labels.ErrorOccurred;
        this.snackBar.open(msg, Labels.Close, { duration: 4000 });
        this.toggling.update((s) => ({ ...s, [id]: false }));
      },
    });
  }
}
