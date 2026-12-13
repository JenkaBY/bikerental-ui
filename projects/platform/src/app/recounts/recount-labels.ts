import { Labels } from '@bikerental/shared';
import type {
  UsageRecountOutcomeStatus,
  UsageRecountScope,
  UsageRecountStatus,
} from '@bikerental/shared';

export const RECOUNT_SCOPE_LABELS: Record<UsageRecountScope, string> = {
  ALL_CLIENTS: Labels.UsageRecountScopeAll,
  SELECTED_CLIENTS: Labels.UsageRecountScopeSelected,
};

export const RECOUNT_STATUS_LABELS: Record<UsageRecountStatus, string> = {
  RUNNING: Labels.UsageRecountStatusRunning,
  COMPLETED: Labels.UsageRecountStatusCompleted,
  COMPLETED_WITH_FAILURES: Labels.UsageRecountStatusCompletedWithFailures,
};

export const RECOUNT_STATUS_CLASSES: Record<UsageRecountStatus, string> = {
  RUNNING: 'bg-sky-100 text-sky-800',
  COMPLETED: 'bg-green-100 text-green-800',
  COMPLETED_WITH_FAILURES: 'bg-amber-100 text-amber-800',
};

export const OUTCOME_STATUS_LABELS: Record<UsageRecountOutcomeStatus, string> = {
  PENDING: Labels.UsageRecountOutcomePending,
  RECOUNTED: Labels.UsageRecountOutcomeRecounted,
  FAILED: Labels.UsageRecountOutcomeFailed,
};

export const OUTCOME_STATUS_CLASSES: Record<UsageRecountOutcomeStatus, string> = {
  PENDING: 'bg-sky-100 text-sky-800',
  RECOUNTED: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
};
