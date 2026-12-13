import { Labels } from '../constant/labels';
import type { LimitDimension, LimitValue } from '../../core/models/subscription-limit.model';

const DIMENSION_LABELS: Record<LimitDimension, string> = {
  RENTAL_POINTS: Labels.LimitDimensionRentalPoints,
  USER_ACCOUNTS: Labels.LimitDimensionUserAccounts,
  EQUIPMENT_UNITS: Labels.LimitDimensionEquipmentUnits,
};

export function limitDimensionLabel(dimension: LimitDimension): string {
  return DIMENSION_LABELS[dimension];
}

const UNLIMITED = '∞';

export function formatLimit(value: LimitValue | undefined): string {
  if (value === undefined) return '—';
  return value === null ? UNLIMITED : String(value);
}

export function formatUsage(usage: number, limit: LimitValue): string {
  return limit === null ? Labels.LimitUsageUnlimited(usage) : Labels.LimitUsageOf(usage, limit);
}

export function isOverLimit(usage: number, limit: LimitValue): boolean {
  return limit !== null && usage > limit;
}
