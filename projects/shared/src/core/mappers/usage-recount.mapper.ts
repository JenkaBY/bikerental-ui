import type {
  UsageRecountOutcomeResponse,
  UsageRecountRequest,
  UsageRecountResponse,
  UsageRecountStartedResponse,
  UsageRecountSummaryResponse,
} from '@api-models';
import type {
  UsageRecountDetails,
  UsageRecountOutcome,
  UsageRecountStarted,
  UsageRecountSummary,
} from '../models/usage-recount.model';

export class UsageRecountMapper {
  static toRequest(clients: readonly string[]): UsageRecountRequest {
    return { clients: [...clients] };
  }

  static fromSummaryResponse(r: UsageRecountSummaryResponse): UsageRecountSummary {
    return {
      recountId: r.recountId,
      requestedBy: r.requestedBy,
      requestedAt: new Date(r.requestedAt),
      scope: r.scope,
      status: r.status,
      recounted: r.recounted ?? 0,
      failed: r.failed ?? 0,
      pending: r.pending ?? 0,
    };
  }

  static fromResponse(r: UsageRecountResponse): UsageRecountDetails {
    return {
      recountId: r.recountId,
      requestedBy: r.requestedBy,
      requestedAt: new Date(r.requestedAt),
      scope: r.scope,
      status: r.status,
      unknownClients: r.unknownClients ?? [],
      outcomes: (r.outcomes ?? []).map(UsageRecountMapper.outcome),
    };
  }

  static fromStartedResponse(r: UsageRecountStartedResponse): UsageRecountStarted {
    return {
      recountId: r.recountId,
      scope: r.scope,
      clients: r.clients ?? [],
      unknownClients: r.unknownClients ?? [],
    };
  }

  private static outcome(r: UsageRecountOutcomeResponse): UsageRecountOutcome {
    return {
      clientSlug: r.clientSlug,
      dimension: r.dimension,
      status: r.status,
      oldUsage: r.oldUsage ?? null,
      newUsage: r.newUsage ?? null,
      countedAt: r.countedAt ? new Date(r.countedAt) : null,
      failureReason: r.failureReason || null,
    };
  }
}
