export type RestoreRunStatusApi = 'IN_PROGRESS' | 'COMPLETED' | 'ROLLED_BACK' | 'ABANDONED';
export type RestoreStepKeyApi =
  | 'SUSPEND'
  | 'WAIT_PUBLICATIONS'
  | 'SAFETY_EXPORT'
  | 'RESTORE_ASIDE'
  | 'DRY_RUN'
  | 'RESTORE_CLIENT'
  | 'REBUILD_ANALYTICS'
  | 'DROP_SCRATCH_DB';
export type RestoreStepKindApi = 'CONSOLE' | 'PLATFORM';
export type RestoreRunOutcomeApi = 'COMPLETED' | 'ROLLED_BACK' | 'ABANDONED';

export interface RestoreStepResponse {
  key: RestoreStepKeyApi;
  kind: RestoreStepKindApi;
  titleCode: string;
  title: string;
  instructionCode: string;
  instruction: string;
  command?: string;
  completedBy?: string;
  completedAt?: string;
  note?: string;
  output?: string;
}

export interface ClientRestoreRunResponse {
  id: string;
  status: RestoreRunStatusApi;
  backupName: string;
  backupTakenAt: string;
  incidentRef?: string;
  startedBy: string;
  startedAt: string;
  steps: RestoreStepResponse[];
}

export interface StartRestoreRunRequest {
  backupName: string;
  backupTakenAt: string;
  incidentRef?: string;
}

export interface CompleteRestoreStepRequest {
  note?: string;
  output?: string;
}

export interface FinishRestoreRunRequest {
  outcome: RestoreRunOutcomeApi;
  note?: string;
}
