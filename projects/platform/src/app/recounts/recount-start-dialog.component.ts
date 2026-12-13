import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { map } from 'rxjs/operators';
import {
  ApiErrorParser,
  applyServerErrors,
  ErrorMessageResolver,
  FormErrorMessages,
  Labels,
  USAGE_RECOUNT_MAX_CLIENTS,
  UsageRecountsStore,
} from '@bikerental/shared';
import type { UsageRecountStarted } from '@bikerental/shared';

export function parseSlugs(text: string): string[] {
  return [...new Set(text.split(/[\s,;]+/).filter((slug) => slug.length > 0))];
}

function maxSlugs(control: AbstractControl<string>): ValidationErrors | null {
  return parseSlugs(control.value ?? '').length > USAGE_RECOUNT_MAX_CLIENTS
    ? { tooManySlugs: true }
    : null;
}

@Component({
  selector: 'app-recount-start-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  templateUrl: './recount-start-dialog.component.html',
})
export class RecountStartDialogComponent {
  protected readonly Labels = Labels;
  protected readonly max = USAGE_RECOUNT_MAX_CLIENTS;
  protected readonly tooManyMessage =
    FormErrorMessages.usageRecountTooManySlugs(USAGE_RECOUNT_MAX_CLIENTS);
  protected readonly store = inject(UsageRecountsStore);
  protected readonly form = new FormGroup({
    clients: new FormControl('', { nonNullable: true, validators: [maxSlugs] }),
  });
  protected readonly count = toSignal(
    this.form.controls.clients.valueChanges.pipe(map((v) => parseSlugs(v).length)),
    { initialValue: 0 },
  );
  protected readonly serverErrors = signal<string[]>([]);

  private readonly dialogRef =
    inject<MatDialogRef<RecountStartDialogComponent, UsageRecountStarted>>(MatDialogRef);
  private readonly resolver = inject(ErrorMessageResolver);
  private readonly destroyRef = inject(DestroyRef);

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.serverErrors.set([]);
    this.store
      .start(parseSlugs(this.form.controls.clients.value))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (started) => this.dialogRef.close(started),
        error: (err: unknown) => this.handleError(err),
      });
  }

  private handleError(err: unknown): void {
    const parsed = ApiErrorParser.parse(err);
    const apiError = {
      ...parsed,
      fieldErrors: parsed.fieldErrors.map((e) => ({
        ...e,
        field: e.field ? e.field.replace(/^clients\[\d+\].*$/, 'clients') : e.field,
      })),
    };
    const unmatched = applyServerErrors(this.form, apiError);
    if (unmatched.length) this.serverErrors.set(unmatched);
    else if (!apiError.fieldErrors.length) this.serverErrors.set([this.resolver.resolve(apiError)]);
  }
}
