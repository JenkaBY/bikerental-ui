import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { finalize, switchMap } from 'rxjs';
import { UsersService } from '../api/generated';
import {
  ApiErrorParser,
  applyServerErrors,
  clearServerErrors,
  ErrorCode,
  ErrorMessageResolver,
  NotificationService,
  SERVER_ERROR_KEY,
  suppressErrorNotification,
} from '../errors';
import { Labels } from '../../shared/constant/labels';
import { FormErrorMessages } from '../../shared/validators/form-error-messages';
import { AuthService } from './auth.service';
import { BusinessActivationService } from './business-activation.service';
import { SESSION_DATA_LOADER } from './session-data-loader.token';
import { passwordPolicyValidator, passwordsMatchValidator } from './password-policy.validator';

type ChangePasswordStep = 'form' | 'activating' | 'delayed';

@Component({
  selector: 'app-change-password',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressBarModule,
  ],
  host: { class: 'flex h-full items-center justify-center p-6' },
  templateUrl: './change-password.component.html',
})
export class ChangePasswordComponent implements OnInit {
  private readonly users = inject(UsersService);
  private readonly auth = inject(AuthService);
  private readonly notifications = inject(NotificationService);
  private readonly resolver = inject(ErrorMessageResolver);
  private readonly activation = inject(BusinessActivationService);
  private readonly loadSessionData = inject(SESSION_DATA_LOADER);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly labels = Labels;
  protected readonly errors = FormErrorMessages;
  protected readonly serverKey = SERVER_ERROR_KEY;
  protected readonly saving = signal(false);
  protected readonly step = signal<ChangePasswordStep>('form');
  protected readonly formError = signal<string | null>(null);
  private readonly activationPending = signal(false);
  protected readonly subtitle = computed(() =>
    this.activationPending() ? Labels.BusinessActivationSubtitle : Labels.ChangePasswordSubtitle,
  );
  protected readonly currentPasswordLabel = computed(() =>
    this.activationPending() ? Labels.BusinessActivationTemporaryPassword : Labels.CurrentPassword,
  );

  protected readonly form = new FormGroup(
    {
      currentPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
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

  ngOnInit(): void {
    this.activation
      .isPending()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((pending) => this.activationPending.set(pending));
  }

  submit(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    clearServerErrors(this.form);
    this.formError.set(null);
    this.saving.set(true);
    const { currentPassword, newPassword } = this.form.getRawValue();

    this.auth
      .withoutTokenRefresh(
        this.users.changePassword({ currentPassword, newPassword }, 'response', {
          context: suppressErrorNotification(),
        }),
      )
      .pipe(
        finalize(() => this.saving.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => this.onSuccess(),
        error: (error: HttpErrorResponse) => this.onError(error),
      });
  }

  private onSuccess(): void {
    this.notifications.success(Labels.PasswordChanged);
    this.form.reset();
    this.step.set('activating');
    this.auth
      .refresh()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          if (result.isAuthenticated && !this.auth.mustChangePassword()) this.continueToApp();
          else this.auth.login();
        },
        error: () => this.auth.login(),
      });
  }

  protected continueToApp(): void {
    this.step.set('activating');
    this.activation
      .waitUntilActive()
      .pipe(
        switchMap(() => {
          this.loadSessionData();
          return this.router.navigateByUrl('/', { replaceUrl: true });
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({ error: () => this.step.set('delayed') });
  }

  private onError(error: HttpErrorResponse): void {
    const apiError = ApiErrorParser.parse(error);
    if (apiError.code === ErrorCode.PASSWORD_INVALID_CURRENT) {
      this.form.controls.currentPassword.setErrors({
        [SERVER_ERROR_KEY]: this.resolver.resolve(apiError),
      });
      return;
    }
    if (apiError.code === ErrorCode.PASSWORD_TEMPORARY_EXPIRED) {
      this.formError.set(this.resolver.resolve(apiError));
      return;
    }
    if (
      apiError.code === ErrorCode.PASSWORD_POLICY_VIOLATION ||
      apiError.code === ErrorCode.PASSWORD_SAME_AS_TEMPORARY
    ) {
      this.form.controls.newPassword.setErrors({
        [SERVER_ERROR_KEY]: this.resolver.resolve(apiError),
      });
      return;
    }
    const unmatched = applyServerErrors(this.form, apiError);
    this.notifications.error(
      unmatched.length > 0 ? unmatched.join(' ') : this.resolver.resolve(apiError),
    );
  }
}
