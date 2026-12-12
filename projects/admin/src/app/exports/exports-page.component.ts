import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ClientExportsPanelComponent, Labels } from '@bikerental/shared';

@Component({
  selector: 'app-exports-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ClientExportsPanelComponent],
  template: `
    <div class="p-4">
      <h1 class="text-lg font-semibold text-slate-800 m-0 mb-3">{{ Labels.ClientExportsTitle }}</h1>
      <app-client-exports-panel />
    </div>
  `,
})
export class ExportsPageComponent {
  protected readonly Labels = Labels;
}
