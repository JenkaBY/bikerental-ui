export type CatalogTransferAction = 'TEMPLATE' | 'EXPORT' | 'DRY_RUN' | 'COMMIT';
export type CatalogTransferOutcome = 'SUCCEEDED' | 'REFUSED' | 'FAILED';
export type CatalogTransferCountType =
  'CREATED' | 'UPDATED' | 'UNCHANGED' | 'DEACTIVATED' | 'ROWS_WITH_ERRORS' | 'EXPORTED_ROWS';

export const CATALOG_TRANSFER_ACTIONS: readonly CatalogTransferAction[] = [
  'TEMPLATE',
  'EXPORT',
  'DRY_RUN',
  'COMMIT',
];
export const CATALOG_TRANSFER_OUTCOMES: readonly CatalogTransferOutcome[] = [
  'SUCCEEDED',
  'REFUSED',
  'FAILED',
];
export const CATALOG_TRANSFER_CATALOGS: readonly string[] = [
  'equipment-types',
  'rental-points',
  'equipment',
  'customers',
  'tariffs',
];

export interface CatalogTransferCount {
  type: CatalogTransferCountType;
  amount: number;
}

export interface CatalogTransfer {
  id: string;
  clientSlug: string;
  clientName: string;
  accountId: string;
  catalog: string;
  action: CatalogTransferAction;
  options: Record<string, string>;
  outcome: CatalogTransferOutcome;
  reasonCode: string | null;
  counts: CatalogTransferCount[];
  fileSize: number | null;
  durationMillis: number;
  occurredAt: Date;
}

export interface CatalogTransferRow {
  transfer: CatalogTransfer;
  accountName: string;
}

export interface CatalogTransferFilter {
  business: string;
  catalog: string;
  action: CatalogTransferAction | '';
  outcome: CatalogTransferOutcome | '';
  from: Date | null;
  to: Date | null;
}

export const EMPTY_CATALOG_TRANSFER_FILTER: CatalogTransferFilter = {
  business: '',
  catalog: '',
  action: '',
  outcome: '',
  from: null,
  to: null,
};
