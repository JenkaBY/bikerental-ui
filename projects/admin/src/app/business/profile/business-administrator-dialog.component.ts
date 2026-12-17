import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import {
  ApiErrorParser,
  CancelButtonComponent,
  ErrorCode,
  isStaleClientVersion,
  Labels,
  ManagedUserStore,
  NotificationService,
  OwnBusinessStore,
  resolveErrorMessage,
  suppressErrorNotification,
} from '@bikerental/shared';
import type { Client, ManagedUser } from '@bikerental/shared';

export interface BusinessAdministratorDialogData {
  business: Client;
}

@Component({
  selector: 'app-business-administrator-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSelectModule,
    CancelButtonComponent,
  ],
  templateUrl: './business-administrator-dialog.component.html',
})
export class BusinessAdministratorDialogComponent {
  protected readonly Labels = Labels;
  protected readonly store = inject(OwnBusinessStore);
  protected readonly business = signal(
    inject<BusinessAdministratorDialogData>(MAT_DIALOG_DATA).business,
  );
  protected readonly selected = signal<ManagedUser | null>(null);
  protected readonly confirming = signal(false);
  protected readonly stale = signal(false);
  protected readonly serverError = signal<string | null>(null);

  private readonly users = inject(ManagedUserStore);
  private readonly dialogRef =
    inject<MatDialogRef<BusinessAdministratorDialogComponent, Client>>(MatDialogRef);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly candidates = computed(() =>
    this.users
      .users()
      .filter(
        (u) =>
          u.status === 'ACTIVE' &&
          u.roles.includes('ADMIN') &&
          u.id !== this.business().administratorId,
      ),
  );

  protected readonly confirmText = computed(() => {
    const user = this.selected();
    return user
      ? Labels.BusinessAdminConfirmText(this.nameOf(user), this.business().displayName)
      : '';
  });

  protected select(user: ManagedUser): void {
    this.selected.set(user);
    this.serverError.set(null);
  }

  protected proceed(): void {
    if (this.selected()) this.confirming.set(true);
  }

  protected back(): void {
    this.confirming.set(false);
  }

  protected confirm(): void {
    const user = this.selected();
    if (!user || this.store.saving() || this.stale()) return;
    this.store
      .changeAdministrator(this.business(), user.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (saved) => {
          this.notifications.success(Labels.BusinessAdminChanged(this.nameOf(user)));
          this.dialogRef.close(saved);
        },
        error: (err: unknown) => this.handleError(err),
      });
  }

  protected reload(): void {
    this.store
      .load({ context: suppressErrorNotification() })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (fresh) => {
          this.business.set(fresh);
          this.stale.set(false);
        },
        error: (err: unknown) =>
          this.notifications.error(resolveErrorMessage(ApiErrorParser.parse(err))),
      });
  }

  protected nameOf(user: ManagedUser): string {
    return user.displayName || user.username;
  }

  private handleError(err: unknown): void {
    const apiError = ApiErrorParser.parse(err);
    if (isStaleClientVersion(apiError)) {
      this.stale.set(true);
      return;
    }
    if (apiError.code === ErrorCode.CLIENT_ADMINISTRATOR_INVALID) {
      this.serverError.set(resolveErrorMessage(apiError));
      this.selected.set(null);
      this.confirming.set(false);
      this.users
        .load({ context: suppressErrorNotification() })
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({ error: () => undefined });
      return;
    }
    this.notifications.error(resolveErrorMessage(apiError));
  }
}
