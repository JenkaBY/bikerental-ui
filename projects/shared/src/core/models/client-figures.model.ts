import type { ClientStatus } from './client.model';

export type ClientRevenueType = 'ACCRUED' | 'PAID' | 'WRITTEN_OFF' | 'PENALTY';
export type ClientWalletType = 'DEPOSIT' | 'WITHDRAWAL';
export type ClientOutstandingType = 'DEFERRED_PAYMENT';
export type ClientFigureType = ClientRevenueType | ClientWalletType | ClientOutstandingType;

export const CLIENT_REVENUE_TYPES: readonly ClientRevenueType[] = [
  'ACCRUED',
  'PAID',
  'WRITTEN_OFF',
  'PENALTY',
];
export const CLIENT_WALLET_TYPES: readonly ClientWalletType[] = ['DEPOSIT', 'WITHDRAWAL'];
export const CLIENT_OUTSTANDING_TYPES: readonly ClientOutstandingType[] = ['DEFERRED_PAYMENT'];

export const MAX_CLIENT_FIGURES_RANGE_DAYS = 366;

export interface ClientFigures {
  readonly clientSlug: string;
  readonly currency: string;
  readonly amounts: Readonly<Record<ClientFigureType, number>>;
}

export interface ClientFiguresRow {
  readonly figures: ClientFigures;
  readonly displayName: string;
  readonly status: ClientStatus | null;
}

export interface ClientFiguresQuery {
  readonly from: Date;
  readonly to: Date;
  readonly clientSlugs: readonly string[];
}

export interface ClientFiguresSummary {
  readonly from: Date;
  readonly to: Date;
  readonly clients: readonly ClientFigures[];
}

export interface ClientOption {
  readonly slug: string;
  readonly displayName: string;
  readonly status: ClientStatus;
}
