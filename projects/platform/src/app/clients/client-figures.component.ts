import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import {
  applyServerErrors,
  type ApiError,
  calendarDayInZone,
  clearServerErrors,
  ClientFiguresStore,
  ErrorMessageResolver,
  FormErrorMessages,
  Labels,
  MAX_CLIENT_FIGURES_RANGE_DAYS,
} from '@bikerental/shared';
import { ClientFiguresTableComponent } from './client-figures-table.component';

const DAY_MS = 24 * 60 * 60 * 1000;

function periodValidator(group: AbstractControl): ValidationErrors | null {
  const from = group.get('from')?.value as Date | null;
  const to = group.get('to')?.value as Date | null;
  if (!from || !to) return null;
  if (from > to) return { rangeInvalid: true };
  const days = Math.round((to.getTime() - from.getTime()) / DAY_MS) + 1;
  return days > MAX_CLIENT_FIGURES_RANGE_DAYS ? { rangeTooLong: true } : null;
}

function monthToDate(timeZone: string): { from: Date; to: Date } {
  const to = calendarDayInZone(new Date(), timeZone);
  return { from: new Date(to.getFullYear(), to.getMonth(), 1), to };
}

@Component({
  selector: 'app-client-figures',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ClientFiguresStore, provideNativeDateAdapter()],
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    ClientFiguresTableComponent,
  ],
  templateUrl: './client-figures.component.html',
})
export class ClientFiguresComponent {
  readonly slug = input.required<string>();
  readonly timeZone = input.required<string>();

  protected readonly Labels = Labels;
  protected readonly FormErrorMessages = FormErrorMessages;
  protected readonly store = inject(ClientFiguresStore);
  protected readonly form = new FormGroup(
    {
      from: new FormControl<Date | null>(null, Validators.required),
      to: new FormControl<Date | null>(null, Validators.required),
    },
    { validators: periodValidator },
  );
  protected readonly generalErrors = signal<string[]>([]);

  private readonly resolver = inject(ErrorMessageResolver);

  constructor() {
    effect(() => {
      const error = this.store.error();
      this.generalErrors.set(error ? this.serverMessages(error) : []);
    });
    effect(() => {
      this.slug();
      const timeZone = this.timeZone();
      untracked(() => {
        if (this.form.pristine) this.form.setValue(monthToDate(timeZone));
        this.apply();
      });
    });
  }

  protected apply(): void {
    clearServerErrors(this.form);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { from, to } = this.form.getRawValue();
    if (!from || !to) return;
    this.store.load({ from, to, clientSlug: this.slug() });
  }

  private serverMessages(error: ApiError): string[] {
    if (!error.fieldErrors.length) return [this.resolver.resolve(error)];
    return applyServerErrors(this.form, error);
  }
}
