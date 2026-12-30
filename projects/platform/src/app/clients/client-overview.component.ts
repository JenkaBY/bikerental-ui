import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {
  canSendTemporaryPassword,
  GeoLocationLookupStore,
  isTerminalClientStatus,
  Labels,
  LocalTimestampPipe,
} from '@bikerental/shared';
import type { Client, ClientStatusTransition } from '@bikerental/shared';
import { ClientStatusActionsComponent } from './client-status-actions.component';

@Component({
  selector: 'app-client-overview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LocalTimestampPipe, MatButtonModule, MatIconModule, ClientStatusActionsComponent],
  templateUrl: './client-overview.component.html',
})
export class ClientOverviewComponent {
  readonly client = input.required<Client>();
  readonly saving = input(false);
  readonly edit = output<void>();
  readonly sendTemporaryPassword = output<void>();
  readonly transition = output<ClientStatusTransition>();

  protected readonly Labels = Labels;
  protected readonly lookup = inject(GeoLocationLookupStore);
  protected readonly canSendTemporaryPassword = canSendTemporaryPassword;
  protected readonly isTerminal = isTerminalClientStatus;
}
