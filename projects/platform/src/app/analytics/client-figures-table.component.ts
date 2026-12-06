import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Labels } from '@bikerental/shared';
import type { ClientFigureType, ClientFiguresRow } from '@bikerental/shared';
import { ClientStatusBadgeComponent } from '../clients/client-status-badge.component';

interface AmountColumn {
  readonly type: ClientFigureType;
  readonly label: string;
  readonly hint?: string;
  readonly groupStart?: boolean;
}

const AMOUNT_COLUMNS: readonly AmountColumn[] = [
  { type: 'ACCRUED', label: Labels.ClientFiguresAccrued, groupStart: true },
  { type: 'PAID', label: Labels.ClientFiguresPaid },
  { type: 'WRITTEN_OFF', label: Labels.ClientFiguresWrittenOff },
  { type: 'PENALTY', label: Labels.ClientFiguresPenalty },
  { type: 'DEPOSIT', label: Labels.ClientFiguresDeposit, groupStart: true },
  { type: 'WITHDRAWAL', label: Labels.ClientFiguresWithdrawal },
  {
    type: 'DEFERRED_PAYMENT',
    label: Labels.ClientFiguresDeferred,
    hint: Labels.ClientFiguresDeferredHint,
    groupStart: true,
  },
];

@Component({
  selector: 'app-client-figures-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DecimalPipe,
    RouterLink,
    MatCardModule,
    MatTableModule,
    MatTooltipModule,
    ClientStatusBadgeComponent,
  ],
  templateUrl: './client-figures-table.component.html',
  styles: `
    :host {
      display: block;
      --mat-table-header-container-height: 36px;
      --mat-table-header-headline-size: 13px;
    }
  `,
})
export class ClientFiguresTableComponent {
  readonly rows = input.required<readonly ClientFiguresRow[]>();

  protected readonly Labels = Labels;
  protected readonly amountColumns = AMOUNT_COLUMNS;
  protected readonly groupColumns = ['g-client', 'g-revenue', 'g-wallet', 'g-outstanding'];
  protected readonly displayedColumns = [
    'client',
    'currency',
    ...AMOUNT_COLUMNS.map((c) => c.type),
  ];
}
