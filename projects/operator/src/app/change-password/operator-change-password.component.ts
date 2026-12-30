import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import {
  ChangePasswordComponent,
  DeployedPath,
  BusinessActivationService,
  Labels,
  tenantAppAddress,
} from '@bikerental/shared';

@Component({
  selector: 'app-operator-change-password',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChangePasswordComponent, MatButtonModule, MatProgressBarModule],
  host: { class: 'block h-full' },
  template: `
    @switch (activationPending()) {
      @case (undefined) {
        <mat-progress-bar mode="indeterminate" />
      }
      @case (true) {
        <div class="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
          <h1 class="m-0 text-xl font-semibold text-slate-800">
            {{ Labels.BusinessActivationInAdminTitle }}
          </h1>
          <p class="m-0 max-w-sm text-sm text-slate-600">
            {{ Labels.BusinessActivationInAdminText }}
          </p>
          <a mat-flat-button color="primary" [href]="adminAddress">
            {{ Labels.BusinessActivationOpenAdmin }}
          </a>
        </div>
      }
      @default {
        <app-change-password />
      }
    }
  `,
})
export class OperatorChangePasswordComponent {
  private readonly baseURI = inject(DOCUMENT).baseURI;

  protected readonly Labels = Labels;
  protected readonly activationPending = toSignal(inject(BusinessActivationService).isPending());
  protected readonly adminAddress = tenantAppAddress(
    'admin',
    DeployedPath.fromBase(this.baseURI).slug ?? '',
    this.baseURI,
  );
}
