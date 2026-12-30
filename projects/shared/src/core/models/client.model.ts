export type ClientStatus =
  | 'DRAFT'
  | 'WAITING_FOR_CONFIRMATION'
  | 'ACTIVE'
  | 'CONFIRMATION_EXPIRED'
  | 'SUSPENDED'
  | 'CLOSED'
  | 'INACTIVE';

export const CLIENT_STATUSES: readonly ClientStatus[] = [
  'DRAFT',
  'WAITING_FOR_CONFIRMATION',
  'ACTIVE',
  'CONFIRMATION_EXPIRED',
  'SUSPENDED',
  'CLOSED',
  'INACTIVE',
];

export type ClientStatusTarget = 'ACTIVE' | 'SUSPENDED' | 'CLOSED';

const TEMPORARY_PASSWORD_STATUSES: ReadonlySet<ClientStatus> = new Set<ClientStatus>([
  'DRAFT',
  'WAITING_FOR_CONFIRMATION',
  'CONFIRMATION_EXPIRED',
]);

export function isTerminalClientStatus(status: ClientStatus): boolean {
  return status === 'CLOSED' || status === 'INACTIVE';
}

export function canSendTemporaryPassword(status: ClientStatus): boolean {
  return TEMPORARY_PASSWORD_STATUSES.has(status);
}

export interface ClientStatusTransition {
  readonly target: ClientStatusTarget;
  readonly reasonRequired: boolean;
}

const CLIENT_TRANSITIONS: Readonly<Record<ClientStatus, readonly ClientStatusTarget[]>> = {
  DRAFT: ['CLOSED'],
  WAITING_FOR_CONFIRMATION: ['CLOSED'],
  CONFIRMATION_EXPIRED: ['CLOSED'],
  ACTIVE: ['SUSPENDED', 'CLOSED'],
  SUSPENDED: ['ACTIVE', 'CLOSED'],
  CLOSED: [],
  INACTIVE: [],
};

export function clientStatusTransitions(from: ClientStatus): readonly ClientStatusTransition[] {
  return CLIENT_TRANSITIONS[from].map((target) => ({
    target,
    reasonRequired: target === 'SUSPENDED' || target === 'CLOSED',
  }));
}

export interface ClientStatusWrite {
  readonly status: ClientStatusTarget;
  readonly reason: string;
}

export interface ClientSummary {
  readonly slug: string;
  readonly displayName: string;
  readonly legalName: string;
  readonly currency: string;
  readonly status: ClientStatus;
  readonly createdAt?: Date;
}

export interface Client extends ClientSummary {
  readonly registrationNumber?: string;
  readonly businessGeoLocationId: number;
  readonly timeZone: string;
  readonly version: number;
  readonly createdBy?: string;
  readonly administratorId?: string;
  readonly updatedAt?: Date;
}

export interface OwnBusinessWrite extends ClientDetailsWrite {
  administratorId: string;
}

export interface ClientDetailsWrite {
  displayName: string;
  legalName: string;
  registrationNumber: string;
  businessGeoLocationId: number;
}

export interface ClientAccountWrite {
  displayName: string;
  username: string;
  email: string;
  phone: string;
}

export interface ClientRegistrationWrite extends ClientDetailsWrite {
  currency: string;
  timeZone: string;
  account: ClientAccountWrite;
}

export interface TemporaryPasswordSent {
  readonly expiresAt: Date;
}

export interface ClientListQuery {
  readonly status: ClientStatus | null;
  readonly query: string;
  readonly pageIndex: number;
  readonly pageSize: number;
}
