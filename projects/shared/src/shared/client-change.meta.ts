import type { ClientChangeKind } from '../core/models/client-change.model';
import { Labels } from './constant/labels';

export const CLIENT_CHANGE_KIND_LABELS: Record<ClientChangeKind, string> = {
  REGISTERED: Labels.ClientHistoryKindRegistered,
  DETAILS_CHANGED: Labels.ClientHistoryKindDetailsChanged,
  STATUS_CHANGED: Labels.ClientHistoryKindStatusChanged,
  EXPORT_REQUESTED: Labels.ClientHistoryKindExportRequested,
  EXPORT_READY: Labels.ClientHistoryKindExportReady,
  EXPORT_FAILED: Labels.ClientHistoryKindExportFailed,
  EXPORT_DOWNLOADED: Labels.ClientHistoryKindExportDownloaded,
  EXPORT_DELETED: Labels.ClientHistoryKindExportDeleted,
  RESTORED: Labels.ClientHistoryKindRestored,
};
