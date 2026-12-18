import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  ViewContainerRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import {
  GeoLocationLookupStore,
  Labels,
  ManagedUserStore,
  OwnBusinessStore,
  suppressErrorNotification,
} from '@bikerental/shared';
import type { Client } from '@bikerental/shared';
import { BusinessEditDialogComponent } from './business-edit-dialog.component';
import { BusinessAdministratorDialogComponent } from './business-administrator-dialog.component';

@Component({
  selector: 'app-business-profile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, MatButtonModule, MatIconModule],
  templateUrl: './business-profile.component.html',
})
export class BusinessProfileComponent {
  protected readonly Labels = Labels;
  protected readonly store = inject(OwnBusinessStore);
  protected readonly lookup = inject(GeoLocationLookupStore);
  private readonly users = inject(ManagedUserStore);
  private readonly dialog = inject(MatDialog);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly administratorName = computed(() => {
    const id = this.store.business()?.administratorId;
    const user = id ? this.users.users().find((u) => u.id === id) : undefined;
    return user ? user.displayName || user.username : Labels.BusinessUnknownUser;
  });

  constructor() {
    this.loadUsers();
  }

  protected retry(): void {
    this.store
      .load({ context: suppressErrorNotification() })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ error: () => undefined });
  }

  protected editDetails(business: Client): void {
    this.dialog.open(BusinessEditDialogComponent, {
      data: { business },
      disableClose: true,
      viewContainerRef: this.viewContainerRef,
    });
  }

  protected changeAdministrator(business: Client): void {
    this.dialog.open(BusinessAdministratorDialogComponent, {
      data: { business },
      width: '520px',
      disableClose: true,
      viewContainerRef: this.viewContainerRef,
    });
  }

  private loadUsers(): void {
    this.users
      .load({ context: suppressErrorNotification() })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ error: () => undefined });
  }
}
