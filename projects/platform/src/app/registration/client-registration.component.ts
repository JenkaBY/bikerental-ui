import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  BusinessRegistrationApi,
  BusinessRegistrationStore,
  GeoService,
  Labels,
  PublicBusinessRegistrationApi,
  PublicGeoService,
} from '@bikerental/shared';
import { RegistrationFormComponent } from './registration-form.component';
import { RegistrationSuccessComponent } from './registration-success.component';

@Component({
  selector: 'app-client-registration',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, RegistrationFormComponent, RegistrationSuccessComponent],
  providers: [
    BusinessRegistrationStore,
    { provide: BusinessRegistrationApi, useClass: PublicBusinessRegistrationApi },
    { provide: GeoService, useClass: PublicGeoService },
  ],
  template: `
    <main class="min-h-screen bg-slate-50 flex justify-center px-4 py-8">
      <section class="w-full max-w-3xl bg-white rounded-lg shadow p-6">
        @if (store.result(); as result) {
          <app-registration-success
            [result]="result"
            [title]="Labels.SignUpSuccessTitle"
            [text]="Labels.SignUpSuccessText"
          >
            <a mat-flat-button color="primary" [href]="result.adminAddress">
              {{ Labels.SignUpGoToAdmin }}
            </a>
          </app-registration-success>
        } @else {
          <h1 class="text-2xl font-medium mb-1">{{ Labels.SignUpTitle }}</h1>
          <p class="text-sm text-slate-600 mb-6">{{ Labels.SignUpSubtitle }}</p>
          <app-registration-form />
        }
      </section>
    </main>
  `,
})
export class ClientRegistrationComponent {
  protected readonly store = inject(BusinessRegistrationStore);
  protected readonly Labels = Labels;
}
