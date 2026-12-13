import type { LimitDimension } from './subscription-limit.model';

export type UsageRecountScope = 'ALL_CLIENTS' | 'SELECTED_CLIENTS';
export type UsageRecountStatus = 'RUNNING' | 'COMPLETED' | 'COMPLETED_WITH_FAILURES';
export type UsageRecountOutcomeStatus = 'PENDING' | 'RECOUNTED' | 'FAILED';

export interface UsageRecountSummary {
  readonly recountId: string;
  readonly requestedBy: string;
  readonly requestedAt: Date;
  readonly scope: UsageRecountScope;
  readonly status: UsageRecountStatus;
  readonly recounted: number;
  readonly failed: number;
  readonly pending: number;
}

export interface UsageRecountRow {
  readonly recount: UsageRecountSummary;
  readonly requestedByName: string;
}

export interface UsageRecountOutcome {
  readonly clientSlug: string;
  readonly dimension: LimitDimension;
  readonly status: UsageRecountOutcomeStatus;
  readonly oldUsage: number | null;
  readonly newUsage: number | null;
  readonly countedAt: Date | null;
  readonly failureReason: string | null;
}

export interface UsageRecountDetails {
  readonly recountId: string;
  readonly requestedBy: string;
  readonly requestedAt: Date;
  readonly scope: UsageRecountScope;
  readonly status: UsageRecountStatus;
  readonly unknownClients: readonly string[];
  readonly outcomes: readonly UsageRecountOutcome[];
}

export interface UsageRecountStarted {
  readonly recountId: string;
  readonly scope: UsageRecountScope;
  readonly clients: readonly string[];
  readonly unknownClients: readonly string[];
}

export const USAGE_RECOUNT_MAX_CLIENTS = 100;

export function isUsageRecountRunning(status: UsageRecountStatus): boolean {
  return status === 'RUNNING';
}
