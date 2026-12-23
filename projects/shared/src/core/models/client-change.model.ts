export type ClientChangeKind =
  | 'REGISTERED'
  | 'DETAILS_CHANGED'
  | 'STATUS_CHANGED'
  | 'EXPORT_REQUESTED'
  | 'EXPORT_READY'
  | 'EXPORT_FAILED'
  | 'EXPORT_DOWNLOADED'
  | 'EXPORT_DELETED'
  | 'RESTORED';

export interface ClientFieldChange {
  readonly field: string;
  readonly previousValue: string | null;
  readonly newValue: string | null;
}

export interface ClientChange {
  readonly id: string;
  readonly kind: ClientChangeKind;
  readonly changedAt: Date;
  readonly changedBy: string | null;
  readonly reason: string | null;
  readonly changes: readonly ClientFieldChange[];
}

export interface ClientChangeRow {
  readonly change: ClientChange;
  readonly author: string;
}

export const CLIENT_CHANGE_KINDS: readonly ClientChangeKind[] = [
  'REGISTERED',
  'DETAILS_CHANGED',
  'STATUS_CHANGED',
  'EXPORT_REQUESTED',
  'EXPORT_READY',
  'EXPORT_FAILED',
  'EXPORT_DOWNLOADED',
  'EXPORT_DELETED',
  'RESTORED',
];

export const ADMINISTRATOR_FIELD = 'administratorId';
export const LOCATION_FIELD = 'businessGeoLocationId';
export const STATUS_FIELD = 'status';

export interface OwnBusinessHistoryQuery {
  readonly kind?: ClientChangeKind;
  readonly from?: Date;
  readonly to?: Date;
  readonly pageIndex: number;
  readonly pageSize: number;
}
