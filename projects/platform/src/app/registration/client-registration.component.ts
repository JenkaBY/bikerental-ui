import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { debounceTime, distinctUntilChanged, filter, of, startWith, switchMap, tap } from 'rxjs';
import {
  ApiErrorParser,
  BusinessRegistrationStore,
  clearServerErrors,
  applyGeoLocationErrors,
  FormErrorMessages,
  GeoLocationSaveError,
  GeoService,
  isSameGeoLocation,
  Labels,
  NotificationService,
  PublicGeoService,
  suppressErrorNotification,
  tenantAppAddress,
  toGeoLocationWrite,
} from '@bikerental/shared';
import type { GeoLocation } from '@bikerental/shared';
import {
  applyRegistrationErrors,
  createClientRegistrationForm,
  toRegistrationWrite,
} from './client-registration-form';
import { RegistrationGeoSectionComponent } from './registration-geo-section.component';
import { RegistrationSuccessComponent } from './registration-success.component';

const INPUT_DEBOUNCE_MS = 400;

@Component({
  selector: 'app-client-registration',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    RegistrationGeoSectionComponent,
    RegistrationSuccessComponent,
  ],
  providers: [
    BusinessRegistrationStore,
    PublicGeoService,
    { provide: GeoService, useExisting: PublicGeoService },
  ],
  templateUrl: './client-registration.component.html',
})
export class ClientRegistrationComponent implements OnInit {
  protected readonly store = inject(BusinessRegistrationStore);
  private readonly geo = inject(PublicGeoService);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);

  protected readonly Labels = Labels;
  protected readonly errors = FormErrorMessages;
  protected readonly form = createClientRegistrationForm();

  protected readonly slugUnlocked = signal(false);
  private readonly savedLocation = signal<GeoLocation | null>(null);
  private readonly status = toSignal(this.form.statusChanges.pipe(startWith(this.form.status)), {
    initialValue: this.form.status,
  });
  private readonly slugValue = toSignal(this.form.controls.slug.valueChanges, {
    initialValue: '',
  });

  protected readonly appAddresses = computed(() => {
    const slug = this.slugValue().trim().toLowerCase() || '…';
    return {
      admin: tenantAppAddress('admin', slug, this.document.baseURI),
      operator: tenantAppAddress('operator', slug, this.document.baseURI),
    };
  });

  protected readonly slugVerdict = computed(() => {
    const check = this.store.slugCheck();
    return check && check.slug === this.slugValue().trim() ? check.verdict : null;
  });

  protected readonly slugHint = computed(() => {
    if (this.store.checking()) return { text: Labels.SignUpSlugChecking, cssClass: '' };
    switch (this.slugVerdict()) {
      case 'AVAILABLE':
        return { text: Labels.SignUpSlugAvailable, cssClass: 'text-green-700' };
      case 'UNAVAILABLE':
        return { text: Labels.SignUpSlugUnavailable, cssClass: 'text-red-700' };
      case 'MALFORMED':
        return { text: Labels.SignUpSlugMalformed, cssClass: 'text-red-700' };
      default:
        return { text: Labels.SignUpSlugHint, cssClass: '' };
    }
  });

  protected readonly canSubmit = computed(
    () =>
      this.status() === 'VALID' &&
      this.slugVerdict() === 'AVAILABLE' &&
      !this.store.checking() &&
      !this.store.saving(),
  );

  ngOnInit(): void {
    this.form.controls.slug.disable();
    this.form.controls.displayName.valueChanges
      .pipe(
        debounceTime(INPUT_DEBOUNCE_MS),
        distinctUntilChanged(),
        filter((name) => !this.slugUnlocked() && name.trim().length > 0),
        switchMap((name) => this.store.suggestSlug(name.trim())),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((slug) => {
        if (slug && !this.slugUnlocked()) this.form.controls.slug.setValue(slug);
      });

    this.form.controls.slug.valueChanges
      .pipe(
        debounceTime(INPUT_DEBOUNCE_MS),
        distinctUntilChanged(),
        switchMap((slug) => {
          const trimmed = slug.trim();
          if (!trimmed) {
            this.store.clearSlugCheck();
            return of(null);
          }
          return this.store.checkSlug(trimmed);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  protected toggleSlugLock(): void {
    const unlocked = !this.slugUnlocked();
    this.slugUnlocked.set(unlocked);
    if (unlocked) this.form.controls.slug.enable();
    else this.form.controls.slug.disable();
    const name = this.form.controls.displayName.value.trim();
    if (unlocked || !name) return;
    this.store
      .suggestSlug(name)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((slug) => {
        if (slug && !this.slugUnlocked()) this.form.controls.slug.setValue(slug);
      });
  }

  protected submit(): void {
    if (!this.canSubmit()) return;
    clearServerErrors(this.form);
    const write = toGeoLocationWrite(this.form.controls.geo.controls.location);
    if (!write) return;
    const saved = this.savedLocation();
    const location$ =
      saved && isSameGeoLocation(write, saved)
        ? of(saved)
        : this.geo
            .saveLocation(write, { context: suppressErrorNotification() })
            .pipe(tap((location) => this.savedLocation.set(location)));
    location$
      .pipe(
        switchMap((location) => this.store.register(toRegistrationWrite(this.form, location.id))),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        error: (err: unknown) => {
          if (err instanceof GeoLocationSaveError) {
            const geoSummary = applyGeoLocationErrors(
              this.form.controls.geo.controls.location,
              err.cause,
            );
            if (geoSummary.length) this.notifications.error(geoSummary.join(' '));
            return;
          }
          const summary = applyRegistrationErrors(this.form, ApiErrorParser.parse(err));
          if (this.form.controls.slug.hasError('server')) this.store.clearSlugCheck();
          if (summary.length) this.notifications.error(summary.join(' '));
        },
      });
  }
}
