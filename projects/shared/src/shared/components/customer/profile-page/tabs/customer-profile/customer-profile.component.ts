import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatSnackBar } from '@angular/material/snack-bar';
import type { CustomerWrite } from '@ui-models';
import { CustomerEditComponent } from '../../../customer-edit/customer-edit.component';
import { CustomerViewComponent } from '../../../customer-view/customer-view.component';
import { CustomerStore } from '../../../../../../core/state/customer.store';
import { CustomerLayoutStore } from '../../../../../../core/state/customer-layout.store';
import { Labels } from '../../../../../constant/labels';
import type { ApiError } from '../../../../../../core/errors/api-error.model';
import { ApiErrorParser } from '../../../../../../core/errors/api-error.parser';
import { ErrorMessageResolver } from '../../../../../../core/errors/error-message.resolver';
import { NotificationService } from '../../../../../../core/errors/notification.service';

@Component({
  selector: 'app-customer-profile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CustomerViewComponent, CustomerEditComponent],
  template: `
    <div class="p-4 md:p-6 max-w-lg">
      @if (customer(); as customerData) {
        @if (editMode()) {
          <app-customer-edit
            [customer]="customerData"
            [saving]="customerStore.saving()"
            [serverError]="serverError()"
            (saveCustomer)="save($event)"
            (unmatchedErrors)="notifications.error($event.join(' '))"
            (cancelEdit)="cancel()"
          />
        } @else {
          <app-customer-view [customer]="customerData" (edit)="editMode.set(true)" />
        }
      }
    </div>
  `,
})
export class CustomerProfileComponent {
  private readonly layoutStore = inject(CustomerLayoutStore);
  protected readonly customerStore = inject(CustomerStore);
  protected readonly notifications = inject(NotificationService);
  private readonly resolver = inject(ErrorMessageResolver);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly editMode = signal(false);
  protected readonly serverError = signal<ApiError | null>(null);
  protected readonly customer = this.layoutStore.customer;

  protected save(write: CustomerWrite): void {
    this.serverError.set(null);
    this.customerStore
      .update(this.customer()!.id, write)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.editMode.set(false);
          this.snackBar.open(Labels.CustomerSaveSuccess, undefined, { duration: 3000 });
        },
        error: (err: unknown) => {
          const apiError = ApiErrorParser.parse(err);
          if (apiError.fieldErrors.length === 0) {
            this.notifications.error(this.resolver.resolve(apiError));
          } else {
            this.serverError.set(apiError);
          }
        },
      });
  }

  protected cancel(): void {
    this.serverError.set(null);
    this.editMode.set(false);
  }
}
