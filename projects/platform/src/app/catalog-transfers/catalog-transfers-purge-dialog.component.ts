import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import {
  ApiErrorParser,
  CatalogTransfersStore,
  ErrorMessageResolver,
  Labels,
  NotificationService,
} from '@bikerental/shared';

export interface CatalogTransfersPurgeDialogData {
  store: CatalogTransfersStore;
}

@Component({
  selector: 'app-catalog-transfers-purge-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideNativeDateAdapter()],
  imports: [
    MatButtonModule,
    MatCheckboxModule,
    MatDatepickerModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ Labels.CatalogTransferPurgeTitle }}</h2>
    <mat-dialog-content class="flex flex-col gap-3">
      <p class="m-0 text-sm text-slate-600">{{ Labels.CatalogTransferPurgeHint }}</p>
      <mat-form-field appearance="outline" subscriptSizing="dynamic">
        <mat-label>{{ Labels.CatalogTransferPurgeBefore }}</mat-label>
        <input
          matInput
          [matDatepicker]="picker"
          [value]="before()"
          [max]="today"
          (dateChange)="before.set($event.value)"
        />
        <mat-datepicker-toggle matIconSuffix [for]="picker" />
        <mat-datepicker #picker />
      </mat-form-field>
      <mat-checkbox [checked]="confirmed()" (change)="confirmed.set($event.checked)">
        {{ Labels.CatalogTransferPurgeConfirm }}
      </mat-checkbox>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>{{ Labels.Cancel }}</button>
      <button mat-flat-button color="warn" [disabled]="!canSubmit()" (click)="submit()">
        {{ Labels.CatalogTransferPurgeSubmit }}
      </button>
    </mat-dialog-actions>
  `,
})
export class CatalogTransfersPurgeDialogComponent {
  protected readonly Labels = Labels;
  protected readonly today = new Date();
  protected readonly before = signal<Date | null>(null);
  protected readonly confirmed = signal(false);

  private readonly data = inject<CatalogTransfersPurgeDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<CatalogTransfersPurgeDialogComponent, boolean>);
  private readonly notifications = inject(NotificationService);
  private readonly messages = inject(ErrorMessageResolver);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly canSubmit = computed(
    () => !!this.before() && this.confirmed() && !this.data.store.purging(),
  );

  protected submit(): void {
    const before = this.before();
    if (!before) return;
    this.data.store
      .purge(before)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (deleted) => {
          this.notifications.success(Labels.catalogTransfersPurged(deleted));
          this.dialogRef.close(true);
        },
        error: (err: unknown) =>
          this.notifications.error(this.messages.resolve(ApiErrorParser.parse(err))),
      });
  }
}
