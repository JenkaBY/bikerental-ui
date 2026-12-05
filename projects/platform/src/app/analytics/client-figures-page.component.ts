import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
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
import { MatSelectModule } from '@angular/material/select';
import {
  applyServerErrors,
  type ApiError,
  clearServerErrors,
  ClientFiguresStore,
  ErrorMessageResolver,
  FormErrorMessages,
  Labels,
  MAX_CLIENT_FIGURES_RANGE_DAYS,
  PageHeaderComponent,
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

function startOfMonth(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

function today(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

@Component({
  selector: 'app-client-figures-page',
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
    MatSelectModule,
    PageHeaderComponent,
    ClientFiguresTableComponent,
  ],
  templateUrl: './client-figures-page.component.html',
})
export class ClientFiguresPageComponent {
  protected readonly Labels = Labels;
  protected readonly FormErrorMessages = FormErrorMessages;
  protected readonly store = inject(ClientFiguresStore);
  protected readonly form = new FormGroup(
    {
      from: new FormControl<Date | null>(startOfMonth(), Validators.required),
      to: new FormControl<Date | null>(today(), Validators.required),
      clientSlugs: new FormControl<string[]>([], { nonNullable: true }),
    },
    { validators: periodValidator },
  );
  protected readonly generalErrors = signal<string[]>([]);

  private readonly resolver = inject(ErrorMessageResolver);

  constructor() {
    this.store.loadOptions();
    effect(() => {
      const error = this.store.error();
      this.generalErrors.set(error ? this.serverMessages(error) : []);
    });
    this.apply();
  }

  protected apply(): void {
    clearServerErrors(this.form);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { from, to, clientSlugs } = this.form.getRawValue();
    if (!from || !to) return;
    this.store.load({ from, to, clientSlugs });
  }

  private serverMessages(error: ApiError): string[] {
    if (!error.fieldErrors.length) return [this.resolver.resolve(error)];
    return applyServerErrors(this.form, error);
  }
}
