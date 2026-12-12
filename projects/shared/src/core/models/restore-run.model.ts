export type RestoreRunStatus = 'IN_PROGRESS' | 'COMPLETED' | 'ROLLED_BACK' | 'ABANDONED';
export type RestoreRunOutcome = Exclude<RestoreRunStatus, 'IN_PROGRESS'>;
export type RestoreStepKind = 'CONSOLE' | 'PLATFORM';
export type RestoreStepKey =
  | 'SUSPEND'
  | 'WAIT_PUBLICATIONS'
  | 'SAFETY_EXPORT'
  | 'RESTORE_ASIDE'
  | 'DRY_RUN'
  | 'RESTORE_CLIENT'
  | 'REBUILD_ANALYTICS'
  | 'DROP_SCRATCH_DB';

export interface RestoreStep {
  readonly key: RestoreStepKey;
  readonly kind: RestoreStepKind;
  readonly titleCode: string;
  readonly title: string;
  readonly instructionCode: string;
  readonly instruction: string;
  readonly command: string | null;
  readonly completedBy: string | null;
  readonly completedAt: Date | null;
  readonly note: string | null;
  readonly output: string | null;
}

export interface RestoreRun {
  readonly id: string;
  readonly status: RestoreRunStatus;
  readonly backupName: string;
  readonly backupTakenAt: Date;
  readonly incidentRef: string | null;
  readonly startedBy: string;
  readonly startedAt: Date;
  readonly steps: readonly RestoreStep[];
}

export interface RestoreRunStart {
  readonly backupName: string;
  readonly backupTakenAt: Date;
  readonly incidentRef: string | null;
}

export interface RestoreStepCompletion {
  readonly note: string | null;
  readonly output: string | null;
}

export interface RestoreRunFinish {
  readonly outcome: RestoreRunOutcome;
  readonly note: string | null;
}

export function isRestoreStepDone(step: RestoreStep): boolean {
  return step.completedAt !== null;
}

export function nextRestoreStep(run: RestoreRun): RestoreStep | null {
  return run.steps.find((s) => !isRestoreStepDone(s)) ?? null;
}
