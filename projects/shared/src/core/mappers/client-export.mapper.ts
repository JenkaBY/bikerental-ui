import type {
  ClientExportResponse,
  ClientExportStartedResponse,
  DownloadDescriptionResponse,
} from '@api-models';
import type {
  ClientExport,
  ClientExportStarted,
  ClientExportStatus,
  StoredFileDownload,
} from '../models/client-export.model';

const DEFAULT_CONTENT_TYPE = 'application/octet-stream';

export class ClientExportMapper {
  static fromResponse(r: ClientExportResponse): ClientExport {
    return {
      exportId: r.exportId ?? '',
      requestedBy: r.requestedBy ?? null,
      status: ClientExportMapper.status(r.status),
      requestedAt: new Date(r.requestedAt ?? 0),
      readyAt: r.readyAt ? new Date(r.readyAt) : null,
      expiresAt: r.expiresAt ? new Date(r.expiresAt) : null,
      sizeBytes: r.sizeBytes ?? null,
      downloadUrl: r.downloadUrl || null,
    };
  }

  static fromStartedResponse(
    r: ClientExportStartedResponse,
    alreadyRequested: boolean,
  ): ClientExportStarted {
    return {
      exportId: r.exportId ?? '',
      status: ClientExportMapper.status(r.status),
      requestedAt: new Date(r.requestedAt ?? 0),
      alreadyRequested,
    };
  }

  static fromDownloadResponse(r: DownloadDescriptionResponse): StoredFileDownload {
    return {
      fileName: r.fileName ?? '',
      sizeBytes: r.sizeBytes ?? null,
      contentType: r.contentType || DEFAULT_CONTENT_TYPE,
      expiresAt: r.expiresAt ? new Date(r.expiresAt) : null,
    };
  }

  private static status(value: ClientExportStatus | undefined): ClientExportStatus {
    return value ?? 'QUEUED';
  }
}
