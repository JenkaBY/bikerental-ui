import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import {
  BusinessRegistrationApi,
  BusinessRegistrationStore,
  Labels,
  PageHeaderComponent,
  PlatformBusinessRegistrationApi,
} from '@bikerental/shared';
import { RegistrationFormComponent } from '../registration/registration-form.component';
import { RegistrationSuccessComponent } from '../registration/registration-success.component';

@Component({
  selector: 'app-client-register',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatButtonModule,
    PageHeaderComponent,
    RegistrationFormComponent,
    RegistrationSuccessComponent,
    RouterLink,
  ],
  providers: [
    BusinessRegistrationStore,
    { provide: BusinessRegistrationApi, useClass: PlatformBusinessRegistrationApi },
  ],
  template: `
    <app-page-header [title]="Labels.RegisterClientTitle" (back)="back()" />
    <section class="max-w-3xl p-4">
      @if (store.result(); as result) {
        <app-registration-success
          [result]="result"
          [title]="Labels.ClientRegisteredSuccess"
          [text]="Labels.ClientRegisteredText"
        >
          <a mat-flat-button color="primary" [routerLink]="['/clients', result.slug]">
            {{ Labels.ClientRegisteredOpen }}
          </a>
        </app-registration-success>
      } @else {
        <app-registration-form [onBehalf]="true" />
      }
    </section>
  `,
})
export class ClientRegisterComponent {
  protected readonly store = inject(BusinessRegistrationStore);
  protected readonly Labels = Labels;
  private readonly router = inject(Router);

  protected back(): void {
    void this.router.navigate(['clients']);
  }
}
