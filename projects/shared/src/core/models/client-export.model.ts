export type ClientExportStatus = 'QUEUED' | 'RUNNING' | 'READY' | 'FAILED' | 'EXPIRED';

export type ClientExportChannel = 'EMAIL';

export const CLIENT_EXPORT_CHANNELS: readonly ClientExportChannel[] = ['EMAIL'];

export interface ClientExport {
  readonly exportId: string;
  readonly requestedBy: string | null;
  readonly status: ClientExportStatus;
  readonly requestedAt: Date;
  readonly readyAt: Date | null;
  readonly expiresAt: Date | null;
  readonly sizeBytes: number | null;
  readonly downloadUrl: string | null;
}

export interface ClientExportRow {
  readonly export: ClientExport;
  readonly requestedByName: string;
}

export interface ClientExportStarted {
  readonly exportId: string;
  readonly status: ClientExportStatus;
  readonly requestedAt: Date;
  readonly alreadyRequested: boolean;
}

export interface StoredFileDownload {
  readonly fileName: string;
  readonly sizeBytes: number | null;
  readonly contentType: string;
  readonly expiresAt: Date | null;
}

export function isClientExportPending(status: ClientExportStatus): boolean {
  return status === 'QUEUED' || status === 'RUNNING';
}
