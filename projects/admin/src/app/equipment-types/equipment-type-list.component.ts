import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { EquipmentTypeStore, Labels } from '@bikerental/shared';
import { EquipmentType } from '@ui-models';
import {
  EquipmentTypeDialogComponent,
  EquipmentTypeDialogData,
} from './equipment-type-dialog.component';

@Component({
  selector: 'app-equipment-type-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatProgressBarModule,
  ],
  template: `
    <div class="px-4 pb-4 page-content">
      <div class="page-actions-bar">
        <button mat-raised-button color="primary" (click)="openCreateDialog()">
          <mat-icon>add</mat-icon>
          <span>{{ Labels.NewEquipmentTypeButton }}</span>
        </button>
        <a mat-stroked-button routerLink="file">
          <mat-icon>upload_file</mat-icon>
          <span>{{ Labels.ImpexEntryButton }}</span>
        </a>
      </div>

      @if (store.loading()) {
        <mat-progress-bar mode="indeterminate" />
      }

      @if (!store.loading() && store.types().length === 0) {
        <div class="text-sm text-slate-500 py-6">{{ Labels.EquipmentTypesEmptyState }}</div>
      } @else {
        <table mat-table [dataSource]="store.types()" class="w-full">
          <ng-container matColumnDef="slug">
            <th mat-header-cell *matHeaderCellDef>{{ Labels.Slug }}</th>
            <td mat-cell *matCellDef="let row">{{ row.slug }}</td>
          </ng-container>

          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>{{ Labels.Name }}</th>
            <td mat-cell *matCellDef="let row">{{ row.name }}</td>
          </ng-container>

          <ng-container matColumnDef="description">
            <th mat-header-cell *matHeaderCellDef>{{ Labels.Description }}</th>
            <td mat-cell *matCellDef="let row">{{ row.description }}</td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef></th>
            <td mat-cell *matCellDef="let row">
              <button mat-icon-button (click)="openEditDialog(row)" [matTooltip]="Labels.Edit">
                <mat-icon>edit</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let _row; columns: displayedColumns"></tr>
        </table>
      }
    </div>
  `,
})
export class EquipmentTypeListComponent {
  protected readonly Labels = Labels;
  readonly store = inject(EquipmentTypeStore);
  private dialog = inject(MatDialog);

  readonly displayedColumns = ['slug', 'name', 'description', 'actions'];

  openCreateDialog(): void {
    this.dialog.open<EquipmentTypeDialogComponent, EquipmentTypeDialogData, boolean>(
      EquipmentTypeDialogComponent,
      { data: {}, disableClose: true, autoFocus: true },
    );
  }

  openEditDialog(type: EquipmentType): void {
    this.dialog.open<EquipmentTypeDialogComponent, EquipmentTypeDialogData, boolean>(
      EquipmentTypeDialogComponent,
      { data: { type }, autoFocus: 'first-tabbable' },
    );
  }
}
