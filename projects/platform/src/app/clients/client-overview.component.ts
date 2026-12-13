import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {
  canSendPasswordLink,
  GeoLocationLookupStore,
  isTerminalClientStatus,
  Labels,
} from '@bikerental/shared';
import type { Client, ClientStatusTransition } from '@bikerental/shared';
import { ClientStatusActionsComponent } from './client-status-actions.component';

@Component({
  selector: 'app-client-overview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, MatButtonModule, MatIconModule, ClientStatusActionsComponent],
  templateUrl: './client-overview.component.html',
})
export class ClientOverviewComponent {
  readonly client = input.required<Client>();
  readonly saving = input(false);
  readonly edit = output<void>();
  readonly sendPasswordLink = output<void>();
  readonly transition = output<ClientStatusTransition>();

  protected readonly Labels = Labels;
  protected readonly lookup = inject(GeoLocationLookupStore);
  protected readonly canSendPasswordLink = canSendPasswordLink;
  protected readonly isTerminal = isTerminalClientStatus;
}
