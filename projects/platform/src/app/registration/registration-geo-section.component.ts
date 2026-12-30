import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { catchError, distinctUntilChanged, map, of, startWith, switchMap } from 'rxjs';
import {
  FormErrorMessages,
  GeoLocationFieldsComponent,
  GeoService,
  Labels,
  syncGeoLocationEnabled,
  TimeZoneSelectComponent,
} from '@bikerental/shared';
import type { RegistrationGeoGroup } from './registration-form';

@Component({
  selector: 'app-registration-geo-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    GeoLocationFieldsComponent,
    TimeZoneSelectComponent,
  ],
  template: `
    <div [formGroup]="group()">
      <app-geo-location-fields
        [group]="group().controls.location"
        [numbered]="true"
        (zoneSuggested)="group().controls.timeZone.setValue($event)"
      />
      @if (group().controls.location.controls.country.hasError('server')) {
        <div class="text-xs text-red-700 mb-2">
          {{ group().controls.location.controls.country.getError('server') }}
        </div>
      }
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-x-4 items-start">
        <app-time-zone-select formControlName="timeZone" [countryCode]="countryCode()" step="3a" />
        <mat-form-field appearance="outline">
          <mat-label>{{ Labels.ClientCurrency }}</mat-label>
          <span matPrefix class="step-badge">3b</span>
          <mat-select formControlName="currency">
            @for (code of currencies(); track code) {
              <mat-option [value]="code">{{ code }}</mat-option>
            } @empty {
              <mat-option disabled>{{ Labels.GeoCountryFirstHint }}</mat-option>
            }
          </mat-select>
          <mat-hint>{{ Labels.ClientCurrencyHint }}</mat-hint>
          @if (group().controls.currency.hasError('server')) {
            <mat-error>{{ group().controls.currency.getError('server') }}</mat-error>
          } @else if (group().controls.currency.hasError('required')) {
            <mat-error>{{ errors.required }}</mat-error>
          }
        </mat-form-field>
      </div>
    </div>
  `,
})
export class RegistrationGeoSectionComponent implements OnInit {
  readonly group = input.required<RegistrationGeoGroup>();

  private readonly geo = inject(GeoService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);
  protected readonly Labels = Labels;
  protected readonly errors = FormErrorMessages;

  protected readonly countryCode = toSignal(
    toObservable(this.group).pipe(
      switchMap((group) => {
        const country = group.controls.location.controls.country;
        return country.valueChanges.pipe(startWith(country.value));
      }),
      map((country) => country?.code ?? null),
      distinctUntilChanged(),
    ),
    { initialValue: null },
  );

  protected readonly currencies = toSignal(
    toObservable(this.countryCode).pipe(
      switchMap((code) =>
        code ? this.geo.currencies(code).pipe(catchError(() => of([] as string[]))) : of([]),
      ),
    ),
    { initialValue: [] as string[] },
  );

  private readonly currencies$ = toObservable(this.currencies);
  private readonly countryCode$ = toObservable(this.countryCode);

  ngOnInit(): void {
    syncGeoLocationEnabled(this.group().controls.location);
    this.group()
      .events.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.cdr.markForCheck());
    this.countryCode$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((code) => {
      const { timeZone, currency } = this.group().controls;
      for (const control of [timeZone, currency]) {
        if (code) control.enable();
        else control.disable();
      }
    });
    this.currencies$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((list) => {
      const currency = this.group().controls.currency;
      currency.setValue(
        list.length === 1 ? list[0] : list.includes(currency.value) ? currency.value : '',
      );
    });
  }
}
