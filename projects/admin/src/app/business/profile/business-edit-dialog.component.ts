import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import {
  ApiErrorParser,
  applyClientErrors,
  applyGeoLocationErrors,
  CancelButtonComponent,
  clearServerErrors,
  createClientForm,
  FormErrorMessages,
  GeoLocationFieldsComponent,
  geoLocationFormValue,
  GeoLocationLookupStore,
  GeoLocationSaveError,
  isSameGeoLocation,
  isStaleClientVersion,
  Labels,
  NotificationService,
  OwnBusinessStore,
  patchClientForm,
  suppressErrorNotification,
  syncGeoLocationEnabled,
  toGeoLocationWrite,
} from '@bikerental/shared';
import type { Client, ClientLocationChoice } from '@bikerental/shared';

export interface BusinessEditDialogData {
  business: Client;
}

@Component({
  selector: 'app-business-edit-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    CancelButtonComponent,
    GeoLocationFieldsComponent,
  ],
  templateUrl: './business-edit-dialog.component.html',
})
export class BusinessEditDialogComponent {
  protected readonly Labels = Labels;
  protected readonly errors = FormErrorMessages;
  protected readonly store = inject(OwnBusinessStore);
  protected readonly business = signal(inject<BusinessEditDialogData>(MAT_DIALOG_DATA).business);
  protected readonly form = createClientForm(false);
  protected readonly stale = signal(false);

  private readonly lookup = inject(GeoLocationLookupStore);
  private readonly dialogRef =
    inject<MatDialogRef<BusinessEditDialogComponent, Client>>(MatDialogRef);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.fill();
  }

  protected save(): void {
    if (this.form.invalid || this.store.saving() || this.stale()) return;
    const location = this.locationChoice();
    if (!location) return;
    clearServerErrors(this.form);
    const raw = this.form.getRawValue();
    this.store
      .updateDetails(
        this.business(),
        {
          displayName: raw.displayName,
          legalName: raw.legalName,
          registrationNumber: raw.registrationNumber,
        },
        location,
      )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (saved) => {
          this.notifications.success(Labels.BusinessDetailsSaved);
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
          this.fill();
        },
        error: (err: unknown) => this.handleError(err),
      });
  }

  private fill(): void {
    const business = this.business();
    patchClientForm(this.form, business);
    const current = this.lookup.byId().get(business.businessGeoLocationId) ?? null;
    this.form.controls.location.reset(geoLocationFormValue(current));
    syncGeoLocationEnabled(this.form.controls.location, []);
    if (current) this.form.controls.location.controls.country.disable({ emitEvent: false });
  }

  private locationChoice(): ClientLocationChoice | null {
    const write = toGeoLocationWrite(this.form.controls.location);
    if (!write) return null;
    const business = this.business();
    const current = this.lookup.byId().get(business.businessGeoLocationId) ?? null;
    return {
      write,
      unchangedId: isSameGeoLocation(write, current) ? business.businessGeoLocationId : null,
    };
  }

  private handleError(err: unknown): void {
    if (err instanceof GeoLocationSaveError) {
      const summary = applyGeoLocationErrors(this.form.controls.location, err.cause);
      if (summary.length) this.notifications.error(summary.join(' '));
      return;
    }
    const apiError = ApiErrorParser.parse(err);
    if (isStaleClientVersion(apiError)) {
      this.stale.set(true);
      return;
    }
    const summary = applyClientErrors(this.form, apiError);
    if (summary.length) this.notifications.error(summary.join(' '));
  }
}
