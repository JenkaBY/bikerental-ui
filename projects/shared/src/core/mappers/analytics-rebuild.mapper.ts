import type {
  AnalyticsRebuildDetailsResponse,
  AnalyticsRebuildStartedResponse,
  AnalyticsRebuildSummaryResponse,
  FigureDifferenceResponse,
  RebuildComparisonResponse,
  TableComparisonResponse,
} from '@api-models';
import type {
  AnalyticsRebuildDetails,
  AnalyticsRebuildStarted,
  AnalyticsRebuildStatus,
  AnalyticsRebuildSummary,
  RebuildComparison,
  RebuildFigureDifference,
  RebuildTableComparison,
} from '../models/analytics-rebuild.model';

export class AnalyticsRebuildMapper {
  static fromSummaryResponse(r: AnalyticsRebuildSummaryResponse): AnalyticsRebuildSummary {
    return {
      rebuildId: r.rebuildId ?? '',
      requestedBy: r.requestedBy ?? null,
      status: AnalyticsRebuildMapper.status(r.status),
      startedAt: new Date(r.startedAt ?? 0),
      finishedAt: r.finishedAt ? new Date(r.finishedAt) : null,
      differencesFound: r.differencesFound ?? null,
      differenceCount: r.differenceCount ?? 0,
    };
  }

  static fromDetailsResponse(r: AnalyticsRebuildDetailsResponse): AnalyticsRebuildDetails {
    return {
      ...AnalyticsRebuildMapper.fromSummaryResponse(r),
      comparison: r.comparison ? AnalyticsRebuildMapper.comparison(r.comparison) : null,
      failureReason: r.failureReason || null,
    };
  }

  static fromStartedResponse(r: AnalyticsRebuildStartedResponse): AnalyticsRebuildStarted {
    return {
      rebuildId: r.rebuildId ?? '',
      clientSlug: r.clientSlug ?? '',
      status: AnalyticsRebuildMapper.status(r.status),
      startedAt: new Date(r.startedAt ?? 0),
    };
  }

  private static status(status: AnalyticsRebuildStatus | undefined): AnalyticsRebuildStatus {
    return status ?? 'RUNNING';
  }

  private static comparison(r: RebuildComparisonResponse): RebuildComparison {
    return {
      tables: (r.tables ?? []).map(AnalyticsRebuildMapper.table),
      differences: (r.differences ?? []).map(AnalyticsRebuildMapper.difference),
      differenceCount: r.differenceCount ?? 0,
    };
  }

  private static table(r: TableComparisonResponse): RebuildTableComparison {
    return {
      table: r.table ?? '',
      rowsBefore: r.rowsBefore ?? 0,
      rowsAfter: r.rowsAfter ?? 0,
      figuresBefore: r.figuresBefore ?? 0,
      figuresAfter: r.figuresAfter ?? 0,
    };
  }

  private static difference(r: FigureDifferenceResponse): RebuildFigureDifference {
    return {
      table: r.table ?? '',
      businessDate: r.businessDate ?? '',
      subjectKey: r.subjectKey ?? '',
      metric: r.metric ?? '',
      before: r.before ?? 0,
      after: r.after ?? 0,
    };
  }
}
