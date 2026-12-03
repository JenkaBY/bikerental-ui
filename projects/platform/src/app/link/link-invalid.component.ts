import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { Labels } from '@bikerental/shared';

@Component({
  selector: 'app-link-invalid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatCardModule],
  host: { class: 'flex min-h-screen items-center justify-center p-6 bg-slate-50' },
  template: `
    <mat-card class="w-full max-w-md">
      <mat-card-header>
        <mat-card-title>{{ Labels.LinkInvalidTitle }}</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <p class="pt-4 text-sm text-slate-600">{{ Labels.LinkInvalidText }}</p>
      </mat-card-content>
    </mat-card>
  `,
})
export class LinkInvalidComponent {
  protected readonly Labels = Labels;
}
