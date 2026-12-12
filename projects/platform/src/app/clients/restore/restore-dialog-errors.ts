import { inject, Injectable } from '@angular/core';
import type { FormGroup } from '@angular/forms';
import {
  ApiErrorParser,
  applyServerErrors,
  ErrorMessageResolver,
  NotificationService,
} from '@bikerental/shared';

@Injectable({ providedIn: 'root' })
export class RestoreDialogErrors {
  private readonly notifications = inject(NotificationService);
  private readonly resolver = inject(ErrorMessageResolver);

  success(message: string): void {
    this.notifications.success(message);
  }

  handle(form: FormGroup, err: unknown): void {
    const apiError = ApiErrorParser.parse(err);
    const summary = applyServerErrors(form, apiError);
    if (summary.length) this.notifications.error(summary.join(' '));
    else if (!apiError.fieldErrors.length)
      this.notifications.error(this.resolver.resolve(apiError));
  }
}
