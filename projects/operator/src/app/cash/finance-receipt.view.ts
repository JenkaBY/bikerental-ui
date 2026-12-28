import {
  buildShiftClosureRows,
  type FinanceReceipt,
  formatFixedMoney,
  Labels,
  type Money,
  shiftClosedTitle,
  type ZonedTimeFormatter,
} from '@bikerental/shared';

export interface FinanceReceiptRow {
  readonly label: string;
  readonly value: string;
}

export interface FinanceReceiptView {
  readonly title: string;
  readonly amount: Money | null;
  readonly rows: readonly FinanceReceiptRow[];
}

export function buildReceiptView(
  receipt: FinanceReceipt,
  formatter: ZonedTimeFormatter,
  locale: string,
  symbol: string,
): FinanceReceiptView {
  switch (receipt.kind) {
    case 'COLLECTION': {
      const { collection } = receipt;
      return {
        title: Labels.OperatorCashHandedIn,
        amount: collection.amount,
        rows: [
          { label: Labels.PointMoveSourceLabel, value: Labels.PointCashCardTitle },
          { label: Labels.PointMoveDestinationLabel, value: Labels.PointMoveBankAccount },
          {
            label: Labels.OperatorReceiptTime,
            value: formatter.timestamp(collection.recordedAt, collection.pointSlug),
          },
          {
            label: Labels.OperatorReceiptRemaining,
            value: formatFixedMoney(collection.cashPosition, locale, symbol),
          },
        ],
      };
    }
    case 'SHIFT_CLOSURE': {
      const { closure, pointName } = receipt;
      const closedAt = formatter.timestamp(closure.closedAt, closure.pointSlug);
      const pointRows = pointName ? [{ label: Labels.MoneyPointLabel, value: pointName }] : [];
      return {
        title: shiftClosedTitle(closure.sequence),
        amount: null,
        rows: [...pointRows, ...buildShiftClosureRows(closure, closedAt, locale, symbol)],
      };
    }
  }
}
