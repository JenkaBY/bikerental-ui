import type {
  ClientLimitResponse,
  LimitChangeRequest,
  LimitChangeResponse,
  LimitResetRequest,
  LimitStandingResponse,
  UsageLimitResponse,
} from '@api-models';
import type {
  ClientLimit,
  LimitChange,
  LimitStanding,
  LimitValue,
  LimitWrite,
  UsageItem,
} from '../models/subscription-limit.model';

const UNLIMITED = -1;

export class SubscriptionLimitMapper {
  static fromResponse(r: ClientLimitResponse): ClientLimit {
    return {
      dimension: r.dimension,
      limit: SubscriptionLimitMapper.value(r.limit),
      source: r.source,
      defaultLimit: SubscriptionLimitMapper.value(r.defaultLimit),
      usage: r.usage,
    };
  }

  static usageFromResponse(r: UsageLimitResponse): UsageItem {
    return {
      dimension: r.dimension,
      limit: SubscriptionLimitMapper.value(r.limit),
      usage: r.usage,
    };
  }

  static changeFromResponse(r: LimitChangeResponse): LimitChange {
    return {
      dimension: r.dimension,
      previous: SubscriptionLimitMapper.standing(r.old),
      next: SubscriptionLimitMapper.standing(r.new),
      changedBy: r.changedBy ?? null,
      changedAt: new Date(r.changedAt),
      reason: r.reason || null,
    };
  }

  static toRequest(w: LimitWrite): LimitChangeRequest {
    return { value: w.value ?? UNLIMITED, ...(w.reason ? { reason: w.reason } : {}) };
  }

  static toResetRequest(reason: string | null): LimitResetRequest {
    return reason ? { reason } : {};
  }

  private static standing(r: LimitStandingResponse): LimitStanding {
    const raw = r.kind === 'VALUE' ? r.value : r.defaultLimit;
    return {
      kind: r.kind,
      value: raw === undefined || raw === null ? undefined : SubscriptionLimitMapper.value(raw),
    };
  }

  private static value(n: number): LimitValue {
    return n < 0 ? null : n;
  }
}
