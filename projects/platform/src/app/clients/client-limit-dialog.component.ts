import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Observable } from 'rxjs';
import {
  ApiErrorParser,
  applyServerErrors,
  ClientLimitsStore,
  ErrorMessageResolver,
  formatLimit,
  FormErrorMessages,
  Labels,
  limitDimensionLabel,
  NotificationService,
} from '@bikerental/shared';
import type { ClientLimit } from '@bikerental/shared';

export type ClientLimitDialogMode = 'value' | 'unlimited' | 'reset';

export interface ClientLimitDialogData {
  readonly slug: string;
  readonly limit: ClientLimit;
  readonly mode: ClientLimitDialogMode;
}

const REASON_MAX = 500;
const UNLIMITED_INPUT = -1;

const TITLES: Record<ClientLimitDialogMode, string> = {
  value: Labels.LimitSetAction,
  unlimited: Labels.LimitUnlimitedAction,
  reset: Labels.LimitResetAction,
};

@Component({
  selector: 'app-client-limit-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  templateUrl: './client-limit-dialog.component.html',
})
export class ClientLimitDialogComponent {
  protected readonly Labels = Labels;
  protected readonly FormErrorMessages = FormErrorMessages;
  protected readonly reasonMax = REASON_MAX;
  protected readonly data = inject<ClientLimitDialogData>(MAT_DIALOG_DATA);
  protected readonly store = inject(ClientLimitsStore);
  protected readonly action = TITLES[this.data.mode];
  protected readonly dimension = limitDimensionLabel(this.data.limit.dimension);
  protected readonly current = formatLimit(this.data.limit.limit);
  protected readonly defaultValue = formatLimit(this.data.limit.defaultLimit);
  protected readonly form = new FormGroup({
    value: new FormControl<number | null>(this.data.limit.limit, {
      validators:
        this.data.mode === 'value'
          ? [Validators.required, Validators.min(UNLIMITED_INPUT), Validators.pattern(/^(-1|\d+)$/)]
          : [],
    }),
    reason: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(REASON_MAX)],
    }),
  });

  private readonly dialogRef =
    inject<MatDialogRef<ClientLimitDialogComponent, ClientLimit>>(MatDialogRef);
  private readonly notifications = inject(NotificationService);
  private readonly resolver = inject(ErrorMessageResolver);
  private readonly destroyRef = inject(DestroyRef);

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const reason = this.form.controls.reason.value.trim() || null;
    this.request(reason)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          this.notifications.success(
            this.data.mode === 'reset' ? Labels.LimitResetDone : Labels.LimitSaved,
          );
          this.dialogRef.close(updated);
        },
        error: (err: unknown) => this.handleError(err),
      });
  }

  private request(reason: string | null): Observable<ClientLimit> {
    const { slug, limit, mode } = this.data;
    if (mode === 'reset') return this.store.reset(slug, limit.dimension, reason);
    const entered = Number(this.form.controls.value.value);
    const value = mode === 'unlimited' || entered === UNLIMITED_INPUT ? null : entered;
    return this.store.set(slug, limit.dimension, { value, reason });
  }

  private handleError(err: unknown): void {
    const apiError = ApiErrorParser.parse(err);
    const summary = applyServerErrors(this.form, apiError);
    if (summary.length) this.notifications.error(summary.join(' '));
    else if (!apiError.fieldErrors.length)
      this.notifications.error(this.resolver.resolve(apiError));
  }
}
