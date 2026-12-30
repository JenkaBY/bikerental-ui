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
  ClientRegistryStore,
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
  patchClientForm,
  suppressErrorNotification,
  syncGeoLocationEnabled,
  toGeoLocationWrite,
} from '@bikerental/shared';
import type { Client, ClientLocationChoice } from '@bikerental/shared';

export interface ClientFormDialogData {
  client: Client;
}

@Component({
  selector: 'app-client-form-dialog',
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
  templateUrl: './client-form-dialog.component.html',
})
export class ClientFormDialogComponent {
  protected readonly Labels = Labels;
  protected readonly errors = FormErrorMessages;
  protected readonly store = inject(ClientRegistryStore);
  protected readonly client = signal(inject<ClientFormDialogData>(MAT_DIALOG_DATA).client);
  protected readonly form = createClientForm();
  protected readonly stale = signal(false);

  private readonly lookup = inject(GeoLocationLookupStore);
  private readonly dialogRef =
    inject<MatDialogRef<ClientFormDialogComponent, Client>>(MatDialogRef);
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
      .update(
        this.client(),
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
          this.notifications.success(Labels.ClientUpdatedSuccess);
          this.dialogRef.close(saved);
        },
        error: (err: unknown) => this.handleError(err),
      });
  }

  protected reload(): void {
    this.store
      .loadClient(this.client().slug, { context: suppressErrorNotification() })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (fresh) => {
          this.lookup.ensure([fresh.businessGeoLocationId]);
          this.client.set(fresh);
          this.stale.set(false);
          this.fill();
        },
        error: (err: unknown) => this.handleError(err),
      });
  }

  private fill(): void {
    const client = this.client();
    patchClientForm(this.form, client);
    const current = this.lookup.byId().get(client.businessGeoLocationId) ?? null;
    this.form.controls.location.reset(geoLocationFormValue(current));
    syncGeoLocationEnabled(this.form.controls.location, []);
    this.form.controls.location.controls.country.disable({ emitEvent: false });
  }

  private locationChoice(): ClientLocationChoice | null {
    const write = toGeoLocationWrite(this.form.controls.location);
    if (!write) return null;
    const client = this.client();
    const current = this.lookup.byId().get(client.businessGeoLocationId) ?? null;
    return {
      write,
      unchangedId: isSameGeoLocation(write, current) ? client.businessGeoLocationId : null,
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
