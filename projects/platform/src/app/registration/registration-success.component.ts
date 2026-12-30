import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Labels } from '@bikerental/shared';
import type { BusinessRegistration } from '@bikerental/shared';

@Component({
  selector: 'app-registration-success',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 class="text-xl font-medium mb-2">{{ title() }}</h2>
    <p class="text-sm text-slate-600 mb-4">{{ text() }}</p>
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
    <ng-content />
  `,
})
export class RegistrationSuccessComponent {
  readonly result = input.required<BusinessRegistration>();
  readonly title = input.required<string>();
  readonly text = input.required<string>();
  protected readonly Labels = Labels;
}
