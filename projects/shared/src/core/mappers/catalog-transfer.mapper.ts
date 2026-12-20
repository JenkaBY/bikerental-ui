import type {
  CatalogTransferCountResponse,
  CatalogTransferFilterParams,
  CatalogTransferResponse,
} from '@api-models';
import type {
  CatalogTransfer,
  CatalogTransferCount,
  CatalogTransferFilter,
} from '../models/catalog-transfer.model';

const DAY_MS = 24 * 60 * 60 * 1000;

export class CatalogTransferMapper {
  static fromResponse(r: CatalogTransferResponse): CatalogTransfer {
    return {
      id: r.id,
      clientSlug: r.clientSlug ?? '',
      clientName: r.clientName ?? '',
      accountId: r.accountId,
      catalog: r.catalog,
      action: r.action,
      options: r.options ?? {},
      outcome: r.outcome,
      reasonCode: r.reasonCode || null,
      counts: (r.counts ?? []).map(CatalogTransferMapper.count),
      fileSize: r.fileSize ?? null,
      durationMillis: r.durationMillis ?? 0,
      occurredAt: new Date(r.occurredAt),
    };
  }

  static toFilterParams(f: CatalogTransferFilter): CatalogTransferFilterParams {
    const params: CatalogTransferFilterParams = {};
    const business = f.business.trim();
    if (business) params.business = business;
    if (f.catalog) params.catalog = f.catalog;
    if (f.action) params.action = f.action;
    if (f.outcome) params.outcome = f.outcome;
    if (f.from) params.from = f.from.toISOString();
    if (f.to) params.to = new Date(f.to.getTime() + DAY_MS).toISOString();
    return params;
  }

  private static count(c: CatalogTransferCountResponse): CatalogTransferCount {
    return { type: c.type, amount: c.amount ?? 0 };
  }
}
