import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import {
  ApiErrorParser,
  applyServerErrors,
  clearServerErrors,
  ErrorCode,
  ErrorMessageResolver,
  FormErrorMessages,
  Labels,
  NotificationService,
  passwordPolicyValidator,
  PasswordLinkStore,
  passwordsMatchValidator,
  SERVER_ERROR_KEY,
} from '@bikerental/shared';

type PasswordLinkState = 'form' | 'done' | 'unusable';

@Component({
  selector: 'app-password-link',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [PasswordLinkStore],
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  host: { class: 'flex min-h-screen items-center justify-center p-6 bg-slate-50' },
  templateUrl: './password-link.component.html',
})
export class PasswordLinkComponent {
  private readonly store = inject(PasswordLinkStore);
  private readonly router = inject(Router);
  private readonly notifications = inject(NotificationService);
  private readonly resolver = inject(ErrorMessageResolver);
  private readonly token = inject(DOCUMENT).location.hash.replace(/^#/, '');

  protected readonly Labels = Labels;
  protected readonly errors = FormErrorMessages;
  protected readonly serverKey = SERVER_ERROR_KEY;
  protected readonly saving = this.store.saving;
  protected readonly state = signal<PasswordLinkState>('form');
  protected readonly form = new FormGroup(
    {
      newPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, passwordPolicyValidator],
      }),
      confirmPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    { validators: passwordsMatchValidator('newPassword', 'confirmPassword') },
  );

  constructor() {
    if (!this.token) void this.router.navigate(['link-invalid'], { replaceUrl: true });
  }

  protected submit(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }
    clearServerErrors(this.form);
    this.store.setPassword(this.token, this.form.getRawValue()).subscribe({
      next: () => this.state.set('done'),
      error: (err: unknown) => this.onError(err),
    });
  }

  private onError(err: unknown): void {
    const apiError = ApiErrorParser.parse(err);
    if (apiError.status === 410 || apiError.code === ErrorCode.USERS_LINK_UNUSABLE) {
      this.state.set('unusable');
      return;
    }
    const unmatched = applyServerErrors(this.form, apiError);
    if (unmatched.length) {
      this.notifications.error(unmatched.join(' '));
    } else if (apiError.fieldErrors.length === 0) {
      this.notifications.error(this.resolver.resolve(apiError));
    }
  }
}
