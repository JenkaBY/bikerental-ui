import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormErrorMessages, Labels } from '@bikerental/shared';
import type { ClientRestoreRunsStore, RestoreRun } from '@bikerental/shared';
import { RestoreDialogErrors } from './restore-dialog-errors';

export interface RestoreStartDialogData {
  readonly slug: string;
  readonly store: ClientRestoreRunsStore;
}

const BACKUP_NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

@Component({
  selector: 'app-restore-start-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  templateUrl: './restore-start-dialog.component.html',
})
export class RestoreStartDialogComponent {
  protected readonly Labels = Labels;
  protected readonly FormErrorMessages = FormErrorMessages;
  protected readonly data = inject<RestoreStartDialogData>(MAT_DIALOG_DATA);
  protected readonly form = new FormGroup({
    backupName: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.maxLength(255),
        Validators.pattern(BACKUP_NAME_PATTERN),
      ],
    }),
    backupTakenAt: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    incidentRef: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(100)],
    }),
  });

  private readonly dialogRef =
    inject<MatDialogRef<RestoreStartDialogComponent, RestoreRun>>(MatDialogRef);
  private readonly errors = inject(RestoreDialogErrors);
  private readonly destroyRef = inject(DestroyRef);

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { backupName, backupTakenAt, incidentRef } = this.form.getRawValue();
    this.data.store
      .start(this.data.slug, {
        backupName: backupName.trim(),
        backupTakenAt: new Date(backupTakenAt),
        incidentRef: incidentRef.trim() || null,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (run) => {
          this.errors.success(Labels.RestoreRunStarted);
          this.dialogRef.close(run);
        },
        error: (err: unknown) => this.errors.handle(this.form, err),
      });
  }
}
