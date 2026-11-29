import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { forkJoin, of, switchMap } from 'rxjs';
import { FormErrorMessages, Labels, PUBLIC_GEO_LOOKUP } from '@bikerental/shared';
import type { PublicGeoCity, PublicGeoCountry } from '@bikerental/shared';
import type { RegistrationGeoGroup } from './client-registration-form';

@Component({
  selector: 'app-registration-geo-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatSelectModule],
  template: `
    @if (!lookup.available) {
      <div class="p-3 rounded bg-amber-50 text-amber-900 text-sm" role="status">
        {{ Labels.SignUpGeoUnavailable }}
      </div>
    } @else {
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2" [formGroup]="group()">
        <mat-form-field appearance="outline">
          <mat-label>{{ Labels.SignUpCountry }}</mat-label>
          <mat-select formControlName="country">
            @for (c of countries(); track c.code) {
              <mat-option [value]="c.code">{{ c.name }}</mat-option>
            }
          </mat-select>
          @if (group().controls.country.hasError('server')) {
            <mat-error>{{ group().controls.country.getError('server') }}</mat-error>
          }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>{{ Labels.SignUpCity }}</mat-label>
          <mat-select formControlName="cityId">
            @for (c of cities(); track c.id) {
              <mat-option [value]="c.id">{{ c.name }}</mat-option>
            }
          </mat-select>
          @if (group().controls.cityId.hasError('server')) {
            <mat-error>{{ group().controls.cityId.getError('server') }}</mat-error>
          }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>{{ Labels.ClientTimeZone }}</mat-label>
          <mat-select formControlName="timeZone">
            @for (z of timeZones(); track z) {
              <mat-option [value]="z">{{ z }}</mat-option>
            }
          </mat-select>
          @if (group().controls.timeZone.hasError('server')) {
            <mat-error>{{ group().controls.timeZone.getError('server') }}</mat-error>
          }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>{{ Labels.ClientCurrency }}</mat-label>
          <mat-select formControlName="currency">
            @for (c of currencies(); track c) {
              <mat-option [value]="c">{{ c }}</mat-option>
            }
          </mat-select>
          @if (group().controls.currency.hasError('required')) {
            <mat-error>{{ errors.required }}</mat-error>
          }
          @if (group().controls.currency.hasError('server')) {
            <mat-error>{{ group().controls.currency.getError('server') }}</mat-error>
          }
        </mat-form-field>
      </div>
    }
  `,
})
export class RegistrationGeoSectionComponent implements OnInit {
  readonly group = input.required<RegistrationGeoGroup>();

  protected readonly lookup = inject(PUBLIC_GEO_LOOKUP);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly Labels = Labels;
  protected readonly errors = FormErrorMessages;

  protected readonly countries = signal<PublicGeoCountry[]>([]);
  protected readonly cities = signal<PublicGeoCity[]>([]);
  protected readonly timeZones = signal<string[]>([]);
  protected readonly currencies = signal<string[]>([]);

  ngOnInit(): void {
    if (!this.lookup.available) return;
    const controls = this.group().controls;
    controls.country.valueChanges
      .pipe(
        switchMap((code) =>
          code
            ? forkJoin({
                cities: this.lookup.cities(code),
                zones: this.lookup.timeZones(code),
                currencies: this.lookup.currencies(code),
              })
            : of({ cities: [], zones: [], currencies: [] }),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(({ cities, zones, currencies }) => {
        this.cities.set(cities);
        this.timeZones.set(zones);
        this.currencies.set(currencies);
        controls.cityId.setValue(cities.length === 1 ? cities[0].id : null);
        controls.timeZone.setValue(zones.length === 1 ? zones[0] : '');
        controls.currency.setValue(currencies.length === 1 ? currencies[0] : '');
      });
    this.lookup
      .countries()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((list) => {
        this.countries.set(list);
        if (list.length === 1) controls.country.setValue(list[0].code);
      });
  }
}
