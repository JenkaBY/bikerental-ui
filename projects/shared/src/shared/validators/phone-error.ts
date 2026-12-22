import type { AbstractControl } from '@angular/forms';
import { FormErrorMessages } from './form-error-messages';

export function phoneErrorMessage(control: AbstractControl): string | null {
  if (control.hasError('server')) return control.getError('server') as string;
  if (control.hasError('required')) return FormErrorMessages.phoneRequired;
  if (control.hasError('maxlength')) return FormErrorMessages.phoneMaxLength;
  if (control.hasError('pattern') || control.hasError('phonePattern')) {
    return FormErrorMessages.phonePattern;
  }
  return null;
}
