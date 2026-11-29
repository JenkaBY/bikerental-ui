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
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { debounceTime, distinctUntilChanged, filter, of, startWith, switchMap } from 'rxjs';
import {
  ApiErrorParser,
  BusinessRegistrationStore,
  clearServerErrors,
  FormErrorMessages,
  Labels,
  NotificationService,
  PUBLIC_GEO_LOOKUP,
} from '@bikerental/shared';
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
    MatFormFieldModule,
    MatInputModule,
    RegistrationGeoSectionComponent,
    RegistrationSuccessComponent,
  ],
  providers: [BusinessRegistrationStore],
  templateUrl: './client-registration.component.html',
})
export class ClientRegistrationComponent implements OnInit {
  protected readonly store = inject(BusinessRegistrationStore);
  private readonly geo = inject(PUBLIC_GEO_LOOKUP);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly Labels = Labels;
  protected readonly errors = FormErrorMessages;
  protected readonly form = createClientRegistrationForm();
  protected readonly geoAvailable = this.geo.available;

  private readonly slugEdited = signal(false);
  private readonly status = toSignal(this.form.statusChanges.pipe(startWith(this.form.status)), {
    initialValue: this.form.status,
  });
  private readonly slugValue = toSignal(this.form.controls.slug.valueChanges, {
    initialValue: '',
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
      this.geoAvailable &&
      this.status() === 'VALID' &&
      this.slugVerdict() === 'AVAILABLE' &&
      !this.store.checking() &&
      !this.store.saving(),
  );

  ngOnInit(): void {
    this.form.controls.displayName.valueChanges
      .pipe(
        debounceTime(INPUT_DEBOUNCE_MS),
        distinctUntilChanged(),
        filter((name) => !this.slugEdited() && name.trim().length > 0),
        switchMap((name) => this.store.suggestSlug(name.trim())),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((slug) => {
        if (slug && !this.slugEdited()) this.form.controls.slug.setValue(slug);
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

  protected onSlugInput(): void {
    this.slugEdited.set(true);
  }

  protected submit(): void {
    if (!this.canSubmit()) return;
    clearServerErrors(this.form);
    const { country, cityId } = this.form.controls.geo.getRawValue();
    this.geo
      .createLocation({ countryCode: country, cityId: cityId ?? 0 })
      .pipe(
        switchMap((locationId) => this.store.register(toRegistrationWrite(this.form, locationId))),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        error: (err: unknown) => {
          const summary = applyRegistrationErrors(this.form, ApiErrorParser.parse(err));
          if (this.form.controls.slug.hasError('server')) this.store.clearSlugCheck();
          if (summary.length) this.notifications.error(summary.join(' '));
        },
      });
  }
}
