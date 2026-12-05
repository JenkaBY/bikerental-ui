export type AnalyticsRebuildStatus = 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'ABANDONED';

export interface AnalyticsRebuildSummary {
  readonly rebuildId: string;
  readonly requestedBy: string | null;
  readonly status: AnalyticsRebuildStatus;
  readonly startedAt: Date;
  readonly finishedAt: Date | null;
  readonly differencesFound: boolean | null;
  readonly differenceCount: number;
}

export interface AnalyticsRebuildRow {
  readonly rebuild: AnalyticsRebuildSummary;
  readonly requestedByName: string;
}

export interface RebuildTableComparison {
  readonly table: string;
  readonly rowsBefore: number;
  readonly rowsAfter: number;
  readonly figuresBefore: number;
  readonly figuresAfter: number;
}

export interface RebuildFigureDifference {
  readonly table: string;
  readonly businessDate: string;
  readonly subjectKey: string;
  readonly metric: string;
  readonly before: number;
  readonly after: number;
}

export interface RebuildComparison {
  readonly tables: readonly RebuildTableComparison[];
  readonly differences: readonly RebuildFigureDifference[];
  readonly differenceCount: number;
}

export interface AnalyticsRebuildDetails extends AnalyticsRebuildSummary {
  readonly comparison: RebuildComparison | null;
  readonly failureReason: string | null;
}

export interface AnalyticsRebuildStarted {
  readonly rebuildId: string;
  readonly clientSlug: string;
  readonly status: AnalyticsRebuildStatus;
  readonly startedAt: Date;
}

export function isRebuildRunning(status: AnalyticsRebuildStatus): boolean {
  return status === 'RUNNING';
}
