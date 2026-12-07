export type LimitDimension = 'RENTAL_POINTS' | 'USER_ACCOUNTS' | 'EQUIPMENT_UNITS';
export type LimitSource = 'DEFAULT' | 'OVERRIDE';
export type LimitValue = number | null;

export interface ClientLimit {
  readonly dimension: LimitDimension;
  readonly limit: LimitValue;
  readonly source: LimitSource;
  readonly defaultLimit: LimitValue;
  readonly usage: number;
}

export interface LimitWrite {
  readonly value: LimitValue;
  readonly reason: string | null;
}

export interface LimitStanding {
  readonly kind: 'VALUE' | 'DEFAULT';
  readonly value: LimitValue | undefined;
}

export interface LimitChange {
  readonly dimension: LimitDimension;
  readonly previous: LimitStanding;
  readonly next: LimitStanding;
  readonly changedBy: string | null;
  readonly changedAt: Date;
  readonly reason: string | null;
}

export interface LimitChangeRow {
  readonly change: LimitChange;
  readonly author: string;
}

export interface UsageItem {
  readonly dimension: LimitDimension;
  readonly limit: LimitValue;
  readonly usage: number;
}
