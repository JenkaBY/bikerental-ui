import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Labels } from '../../constant/labels';
import { FormErrorMessages } from '../../validators/form-error-messages';
import { ACCOUNT_PHONE_MAX_LENGTH } from '../../validators/phone-validators';

@Component({
  selector: 'app-account-phone-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  template: `
    <mat-form-field appearance="outline" class="w-full">
      <mat-label>{{ labels.Phone }}</mat-label>
      <input
        matInput
        type="tel"
        autocomplete="tel"
        [formControl]="control()"
        [attr.maxlength]="maxLength"
      />
      <mat-hint>{{ labels.AccountPhoneHint }}</mat-hint>
      @if (control().hasError('required') && control().touched) {
        <mat-error>{{ errors.phoneRequired }}</mat-error>
      }
      @if (control().hasError('maxlength')) {
        <mat-error>{{ errors.phoneMaxLength }}</mat-error>
      }
      @if (control().hasError('phonePattern')) {
        <mat-error>{{ errors.phonePattern }}</mat-error>
      }
      @if (control().hasError('server')) {
        <mat-error>{{ control().getError('server') }}</mat-error>
      }
    </mat-form-field>
  `,
})
export class AccountPhoneFieldComponent {
  readonly control = input.required<FormControl<string>>();

  protected readonly labels = Labels;
  protected readonly errors = FormErrorMessages;
  protected readonly maxLength = ACCOUNT_PHONE_MAX_LENGTH;
}
