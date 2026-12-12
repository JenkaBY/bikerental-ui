import type {
  ClientRestoreRunResponse,
  CompleteRestoreStepRequest,
  FinishRestoreRunRequest,
  RestoreStepResponse,
  StartRestoreRunRequest,
} from '../api/restore-run/restore-run-api.model';
import type {
  RestoreRun,
  RestoreRunFinish,
  RestoreRunStart,
  RestoreStep,
  RestoreStepCompletion,
} from '../models/restore-run.model';

export class RestoreRunMapper {
  static fromResponse(r: ClientRestoreRunResponse): RestoreRun {
    return {
      id: r.id,
      status: r.status,
      backupName: r.backupName,
      backupTakenAt: new Date(r.backupTakenAt),
      incidentRef: r.incidentRef || null,
      startedBy: r.startedBy,
      startedAt: new Date(r.startedAt),
      steps: (r.steps ?? []).map(RestoreRunMapper.step),
    };
  }

  static toStartRequest(w: RestoreRunStart): StartRestoreRunRequest {
    return {
      backupName: w.backupName,
      backupTakenAt: w.backupTakenAt.toISOString(),
      incidentRef: w.incidentRef ?? undefined,
    };
  }

  static toCompleteRequest(w: RestoreStepCompletion): CompleteRestoreStepRequest {
    return { note: w.note ?? undefined, output: w.output ?? undefined };
  }

  static toFinishRequest(w: RestoreRunFinish): FinishRestoreRunRequest {
    return { outcome: w.outcome, note: w.note ?? undefined };
  }

  private static step(r: RestoreStepResponse): RestoreStep {
    return {
      key: r.key,
      kind: r.kind,
      titleCode: r.titleCode,
      title: r.title,
      instructionCode: r.instructionCode,
      instruction: r.instruction,
      command: r.command || null,
      completedBy: r.completedBy ?? null,
      completedAt: r.completedAt ? new Date(r.completedAt) : null,
      note: r.note || null,
      output: r.output || null,
    };
  }
}
