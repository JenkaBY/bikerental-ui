import { Labels } from '@bikerental/shared';
import type {
  CatalogTransferAction,
  CatalogTransferCountType,
  CatalogTransferOutcome,
} from '@bikerental/shared';

export const TRANSFER_ACTION_LABELS: Record<CatalogTransferAction, string> = {
  TEMPLATE: Labels.CatalogTransferActionTemplate,
  EXPORT: Labels.CatalogTransferActionExport,
  DRY_RUN: Labels.CatalogTransferActionDryRun,
  COMMIT: Labels.CatalogTransferActionCommit,
};

export const TRANSFER_OUTCOME_LABELS: Record<CatalogTransferOutcome, string> = {
  SUCCEEDED: Labels.CatalogTransferOutcomeSucceeded,
  REFUSED: Labels.CatalogTransferOutcomeRefused,
  FAILED: Labels.CatalogTransferOutcomeFailed,
};

export const TRANSFER_OUTCOME_CLASSES: Record<CatalogTransferOutcome, string> = {
  SUCCEEDED: 'bg-green-100 text-green-800',
  REFUSED: 'bg-amber-100 text-amber-800',
  FAILED: 'bg-red-100 text-red-800',
};

export const TRANSFER_COUNT_LABELS: Record<CatalogTransferCountType, string> = {
  CREATED: Labels.CatalogTransferCountCreated,
  UPDATED: Labels.CatalogTransferCountUpdated,
  UNCHANGED: Labels.CatalogTransferCountUnchanged,
  DEACTIVATED: Labels.CatalogTransferCountDeactivated,
  ROWS_WITH_ERRORS: Labels.CatalogTransferCountRowsWithErrors,
  EXPORTED_ROWS: Labels.CatalogTransferCountExportedRows,
};

export const TRANSFER_CATALOG_LABELS: Record<string, string> = {
  'equipment-types': Labels.ImpexEquipmentTypesCatalog,
  'rental-points': Labels.ImpexPointsCatalog,
  equipment: Labels.ImpexEquipmentCatalog,
  customers: Labels.ImpexCustomersCatalog,
  tariffs: Labels.ImpexTariffsCatalog,
};

export function catalogLabel(catalog: string): string {
  return TRANSFER_CATALOG_LABELS[catalog] ?? catalog;
}
