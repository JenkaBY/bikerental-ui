import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Labels } from '@bikerental/shared';
import type { BusinessRegistration } from '@bikerental/shared';

@Component({
  selector: 'app-registration-success',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule],
  template: `
    <h2 class="text-xl font-medium mb-2">{{ Labels.SignUpSuccessTitle }}</h2>
    <p class="text-sm text-slate-600 mb-4">{{ Labels.SignUpSuccessText }}</p>
    <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm mb-6">
      <dt class="font-medium">{{ Labels.SignUpAdminAddress }}</dt>
      <dd class="break-all">
        <a [href]="result().adminAddress">{{ result().adminAddress }}</a>
      </dd>
      <dt class="font-medium">{{ Labels.SignUpOperatorAddress }}</dt>
      <dd class="break-all">
        <a [href]="result().operatorAddress">{{ result().operatorAddress }}</a>
      </dd>
    </dl>
    <a mat-flat-button color="primary" [href]="result().adminAddress">
      {{ Labels.SignUpGoToAdmin }}
    </a>
  `,
})
export class RegistrationSuccessComponent {
  readonly result = input.required<BusinessRegistration>();
  protected readonly Labels = Labels;
}
