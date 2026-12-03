import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Labels } from '../../shared/constant/labels';
import { ErrorMessageCatalog } from '../errors/error-messages';
import { AuthService } from './auth.service';
import { SessionEndReasonStore } from './session-end-reason.store';

@Component({
  selector: 'app-signed-out',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule],
  host: { class: 'flex h-full items-center justify-center p-8' },
  template: `
    <div class="flex max-w-md flex-col items-center gap-4 text-center">
      <mat-icon class="text-amber-500" style="font-size: 48px; height: 48px; width: 48px"
        >storefront</mat-icon
      >
      <h1 class="text-2xl font-semibold text-slate-800">{{ labels.SignedOutTitle }}</h1>
      <p class="text-sm text-slate-500">{{ reason() }}</p>
      <button mat-flat-button type="button" (click)="onSignIn()">{{ labels.SignInAgain }}</button>
    </div>
  `,
})
export class SignedOutComponent {
  protected readonly labels = Labels;
  private readonly auth = inject(AuthService);
  private readonly endReason = inject(SessionEndReasonStore);

  protected readonly reason = computed(() => {
    const code = this.endReason.code();
    const template = code ? ErrorMessageCatalog[code] : undefined;
    if (typeof template === 'string') {
      return template;
    }
    return template ? template({}) : Labels.SignedOutDetail;
  });

  protected onSignIn(): void {
    this.auth.signInAgain();
  }
}
