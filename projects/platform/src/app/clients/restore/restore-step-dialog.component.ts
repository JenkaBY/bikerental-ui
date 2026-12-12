import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormErrorMessages, Labels } from '@bikerental/shared';
import type { ClientRestoreRunsStore, RestoreRun, RestoreStep } from '@bikerental/shared';
import { RestoreDialogErrors } from './restore-dialog-errors';

export interface RestoreStepDialogData {
  readonly slug: string;
  readonly runId: string;
  readonly step: RestoreStep;
  readonly title: string;
  readonly store: ClientRestoreRunsStore;
}

const NOTE_MAX = 500;
const OUTPUT_MAX = 20000;

@Component({
  selector: 'app-restore-step-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  templateUrl: './restore-step-dialog.component.html',
})
export class RestoreStepDialogComponent {
  protected readonly Labels = Labels;
  protected readonly FormErrorMessages = FormErrorMessages;
  protected readonly noteMax = NOTE_MAX;
  protected readonly outputMax = OUTPUT_MAX;
  protected readonly data = inject<RestoreStepDialogData>(MAT_DIALOG_DATA);
  protected readonly form = new FormGroup({
    note: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(NOTE_MAX)] }),
    output: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(OUTPUT_MAX)],
    }),
  });

  private readonly dialogRef =
    inject<MatDialogRef<RestoreStepDialogComponent, RestoreRun>>(MatDialogRef);
  private readonly errors = inject(RestoreDialogErrors);
  private readonly destroyRef = inject(DestroyRef);

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { note, output } = this.form.getRawValue();
    const { slug, runId, step, store } = this.data;
    store
      .completeStep(slug, runId, step.key, {
        note: note.trim() || null,
        output: output.trim() ? output : null,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (run) => {
          this.errors.success(Labels.RestoreStepMarked);
          this.dialogRef.close(run);
        },
        error: (err: unknown) => this.errors.handle(this.form, err),
      });
  }
}
