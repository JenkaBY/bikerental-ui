import type {
  CloseShiftRequest,
  CollectionRequest,
  CollectionResponse,
  Movement,
  NextShift,
  PagePointMovementResponse,
  PointFigureResponse,
  PointLedgerResponse,
  PointMovementResponse,
  PointPositionsResponse,
  PositionTotal,
  RunningShiftResponse,
  ShiftClosureResponse,
  TerminalSettlementRequest,
  TerminalSettlementResponse,
} from '@api-models';
import { POINT_MOVEMENT_KINDS, POINT_POSITION_KINDS } from '../models';
import type {
  CashCollection,
  CashCollectionWrite,
  Money,
  PointMovement,
  PointMovementKind,
  PointMovementPage,
  PointPeriod,
  PointPeriodResults,
  PointPositionAmounts,
  PointPositionKind,
  PointPositions,
  PointPositionsOverview,
  RunningShift,
  ShiftClosure,
  ShiftClosureWrite,
  TerminalSettlement,
  TerminalSettlementWrite,
} from '../models';
import { makeMoney } from './money.mapper';

export interface PointPositionEntry {
  readonly kind: string;
  readonly amount: number;
}

type PointFigureType = PointFigureResponse['type'];

export class PointFinanceMapper {
  static positionsOverviewFromResponse(r: PointPositionsResponse): PointPositionsOverview {
    return {
      points: (r.points ?? []).map((p) => PointFinanceMapper.pointPositionsFromResponse(p)),
      totals: PointFinanceMapper.toAmounts(PointFinanceMapper.entriesOf(r.totals ?? [])),
    };
  }

  static pointPositionsFromResponse(r: PointLedgerResponse): PointPositions {
    return {
      pointSlug: r.pointSlug,
      amounts: PointFinanceMapper.toAmounts(PointFinanceMapper.entriesOf(r.positions ?? [])),
      pointStatus: null,
    };
  }

  static periodResultsFromFigures(
    figures: readonly PointFigureResponse[],
    period: PointPeriod,
    pointSlug: string | null,
  ): PointPeriodResults {
    const figureOf = (type: PointFigureType) => figures.find((f) => f.type === type);
    const amountOf = (type: PointFigureType) => PointFinanceMapper.money(figureOf(type)?.amount);
    const collected = amountOf('COLLECTIONS');
    const terminalSettled = amountOf('TERMINAL_SETTLEMENTS');
    return {
      from: period.from,
      to: period.to,
      pointSlug,
      revenue: amountOf('REVENUE'),
      corrections: amountOf('CORRECTIONS'),
      result: amountOf('RESULT'),
      collected,
      collectedCount: figureOf('COLLECTIONS')?.count ?? null,
      terminalSettled,
      terminalSettledCount: figureOf('TERMINAL_SETTLEMENTS')?.count ?? null,
      total: PointFinanceMapper.sum(collected, terminalSettled),
    };
  }

  static movementPageFromResponse(
    r: PagePointMovementResponse,
    pageIndex: number,
    pageSize: number,
  ): PointMovementPage {
    return {
      items: (r.items ?? []).map((m) => PointFinanceMapper.movementFromResponse(m)),
      totalItems: r.totalItems ?? 0,
      pageIndex,
      pageSize,
    };
  }

  static movementFromResponse(r: PointMovementResponse): PointMovement {
    return {
      transactionId: r.transactionId,
      recordedAt: new Date(r.recordedAt),
      kind: PointFinanceMapper.toMovementKind(r.kind),
      signedAmount: PointFinanceMapper.money(r.amount),
      runningBalance:
        r.runningBalance === undefined || r.runningBalance === null
          ? null
          : PointFinanceMapper.money(r.runningBalance),
      recordedById: r.recordedBy,
      customerId: r.customerId ?? null,
      rentalId: r.rentalId ?? null,
      shiftId: r.shiftId ?? null,
    };
  }

  static runningShiftFromResponse(r: RunningShiftResponse): RunningShift {
    const totals = new Map<PointMovementKind, number>();
    for (const movement of r.movements ?? []) {
      const kind = PointFinanceMapper.shiftMovementKind(movement.type);
      totals.set(kind, (totals.get(kind) ?? 0) + movement.amount);
    }
    return {
      shiftId: r.shiftId,
      pointSlug: r.pointSlug,
      sequence: r.sequence,
      openedAt: new Date(r.openedAt),
      openingAmount: PointFinanceMapper.money(r.openingAmount),
      kindTotals: [...totals]
        .filter(([, amount]) => PointFinanceMapper.round(amount) !== 0)
        .map(([kind, amount]) => ({ kind, signedAmount: PointFinanceMapper.money(amount) })),
      expectedCash: PointFinanceMapper.money(r.expectedCash),
    };
  }

  static collectionToRequest(write: CashCollectionWrite): CollectionRequest {
    return { idempotencyKey: write.idempotencyKey, amount: write.amount };
  }

  static collectionFromResponse(r: CollectionResponse): CashCollection {
    return {
      transactionId: r.transactionId,
      pointSlug: r.pointSlug,
      amount: PointFinanceMapper.money(r.amount),
      cashPosition: PointFinanceMapper.money(r.cashPosition),
      recordedAt: new Date(r.recordedAt),
    };
  }

  static settlementToRequest(write: TerminalSettlementWrite): TerminalSettlementRequest {
    const date = write.statementDate;
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return {
      idempotencyKey: write.idempotencyKey,
      amount: write.amount,
      statementDate: `${date.getFullYear()}-${month}-${day}`,
    };
  }

  static settlementFromResponse(r: TerminalSettlementResponse): TerminalSettlement {
    return {
      transactionId: r.transactionId,
      pointSlug: r.pointSlug,
      amount: PointFinanceMapper.money(r.amount),
      statementDate: new Date(`${r.statementDate}T00:00:00`),
      cardTerminalPosition: PointFinanceMapper.money(r.cardTerminalPosition),
      recordedAt: new Date(r.recordedAt),
    };
  }

  static closureToRequest(write: ShiftClosureWrite): CloseShiftRequest {
    return {
      idempotencyKey: write.idempotencyKey,
      shiftId: write.shiftId,
      countedAmount: write.countedAmount.amount,
    };
  }

  static closureFromResponse(r: ShiftClosureResponse): ShiftClosure {
    const next: NextShift | undefined = r.nextShift;
    return {
      shiftId: r.shift.shiftId,
      sequence: r.shift.sequence,
      pointSlug: r.shift.pointSlug,
      openedAt: new Date(r.shift.openedAt),
      closedAt: new Date(r.shift.closedAt),
      expectedCash: PointFinanceMapper.money(r.shift.expectedAmount),
      countedAmount: PointFinanceMapper.money(r.shift.countedAmount),
      difference: PointFinanceMapper.money(r.shift.discrepancy),
      nextShiftId: next?.shiftId ?? null,
      nextOpeningAmount: next ? PointFinanceMapper.money(next.openingAmount) : null,
    };
  }

  static toPositionKind(raw: string | null | undefined): PointPositionKind | null {
    return POINT_POSITION_KINDS.find((kind) => kind === raw) ?? null;
  }

  static toMovementKind(raw: string | null | undefined): PointMovementKind {
    return POINT_MOVEMENT_KINDS.find((kind) => kind === raw) ?? 'OTHER';
  }

  static toAmounts(entries: readonly PointPositionEntry[]): PointPositionAmounts {
    const totals = new Map<PointPositionKind, number>();
    for (const entry of entries) {
      const kind = PointFinanceMapper.toPositionKind(entry.kind);
      if (kind) totals.set(kind, (totals.get(kind) ?? 0) + entry.amount);
    }
    return {
      CASH: PointFinanceMapper.money(totals.get('CASH')),
      CARD_TERMINAL: PointFinanceMapper.money(totals.get('CARD_TERMINAL')),
      BANK: PointFinanceMapper.money(totals.get('BANK')),
      REVENUE: PointFinanceMapper.money(totals.get('REVENUE')),
      CORRECTIONS: PointFinanceMapper.money(totals.get('CORRECTIONS')),
    };
  }

  static money(amount: number | null | undefined): Money {
    return makeMoney(PointFinanceMapper.round(amount ?? 0));
  }

  static sum(a: Money, b: Money): Money {
    return makeMoney(PointFinanceMapper.round(a.amount + b.amount), a.currency);
  }

  private static shiftMovementKind(type: Movement['type']): PointMovementKind {
    return type === 'PAYOUT' ? 'WITHDRAWAL' : PointFinanceMapper.toMovementKind(type);
  }

  private static entriesOf(positions: readonly PositionTotal[]): PointPositionEntry[] {
    return positions.map((p) => ({ kind: p.position, amount: p.balance }));
  }

  private static round(value: number): number {
    return Math.round(value * 100) / 100;
  }
}
