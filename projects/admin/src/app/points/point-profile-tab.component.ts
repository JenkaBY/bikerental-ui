import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PointAdminStore } from '@bikerental/shared';
import { PointProfileFormComponent } from './point-profile-form.component';
import { PointStatusActionsComponent } from './point-status-actions.component';

@Component({
  selector: 'app-point-profile-tab',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PointProfileFormComponent, PointStatusActionsComponent],
  template: `
    <div class="px-4 md:px-6 pb-4 md:pb-6 flex flex-col gap-4">
      @if (points.selected(); as point) {
        <div class="flex justify-end">
          <app-point-status-actions [point]="point" />
        </div>
        <app-point-profile-form [mode]="'edit'" [point]="point" />
      }
    </div>
  `,
})
export class PointProfileTabComponent {
  protected readonly points = inject(PointAdminStore);
}
