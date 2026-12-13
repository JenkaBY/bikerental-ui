import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { GeoLocationLookupStore, Labels } from '@bikerental/shared';
import type { Client } from '@bikerental/shared';

@Component({
  selector: 'app-client-overview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe],
  templateUrl: './client-overview.component.html',
})
export class ClientOverviewComponent {
  readonly client = input.required<Client>();

  protected readonly Labels = Labels;
  protected readonly lookup = inject(GeoLocationLookupStore);
}
