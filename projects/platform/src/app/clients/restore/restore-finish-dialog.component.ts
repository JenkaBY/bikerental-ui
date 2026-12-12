import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { FormErrorMessages, Labels } from '@bikerental/shared';
import type { ClientRestoreRunsStore, RestoreRun, RestoreRunOutcome } from '@bikerental/shared';
import { RestoreDialogErrors } from './restore-dialog-errors';

export interface RestoreFinishDialogData {
  readonly slug: string;
  readonly runId: string;
  readonly store: ClientRestoreRunsStore;
}

const NOTE_MAX = 500;

@Component({
  selector: 'app-restore-finish-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatRadioModule,
  ],
  templateUrl: './restore-finish-dialog.component.html',
})
export class RestoreFinishDialogComponent {
  protected readonly Labels = Labels;
  protected readonly FormErrorMessages = FormErrorMessages;
  protected readonly noteMax = NOTE_MAX;
  protected readonly data = inject<RestoreFinishDialogData>(MAT_DIALOG_DATA);
  protected readonly outcomes: readonly { value: RestoreRunOutcome; label: string }[] = [
    { value: 'COMPLETED', label: Labels.RestoreStatusCompleted },
    { value: 'ROLLED_BACK', label: Labels.RestoreStatusRolledBack },
    { value: 'ABANDONED', label: Labels.RestoreStatusAbandoned },
  ];
  protected readonly form = new FormGroup({
    outcome: new FormControl<RestoreRunOutcome>('COMPLETED', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    note: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(NOTE_MAX)] }),
  });

  private readonly dialogRef =
    inject<MatDialogRef<RestoreFinishDialogComponent, RestoreRun>>(MatDialogRef);
  private readonly errors = inject(RestoreDialogErrors);
  private readonly destroyRef = inject(DestroyRef);

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { outcome, note } = this.form.getRawValue();
    const { slug, runId, store } = this.data;
    store
      .finish(slug, runId, { outcome, note: note.trim() || null })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (run) => {
          this.errors.success(Labels.RestoreRunFinished);
          this.dialogRef.close(run);
        },
        error: (err: unknown) => this.errors.handle(this.form, err),
      });
  }
}
