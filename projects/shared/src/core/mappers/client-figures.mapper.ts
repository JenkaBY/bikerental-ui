import type { ClientFiguresResponse, ClientSummariesResponse } from '@api-models';
import { parseDate, toIsoDate } from '../../shared/utils/date.util';
import type {
  ClientFigures,
  ClientFiguresQuery,
  ClientFiguresSummary,
  ClientFigureType,
} from '../models/client-figures.model';
import type { ClientSummaryFilterParams } from '@api-models';

const ZERO_AMOUNTS: Record<ClientFigureType, number> = {
  ACCRUED: 0,
  PAID: 0,
  WRITTEN_OFF: 0,
  PENALTY: 0,
  DEPOSIT: 0,
  WITHDRAWAL: 0,
  DEFERRED_PAYMENT: 0,
};

export class ClientFiguresMapper {
  static fromResponse(r: ClientSummariesResponse, query: ClientFiguresQuery): ClientFiguresSummary {
    return {
      from: parseDate(r.from) ?? query.from,
      to: parseDate(r.to) ?? query.to,
      clients: (r.clients ?? []).map(ClientFiguresMapper.figures),
    };
  }

  static toFilterParams(query: ClientFiguresQuery): ClientSummaryFilterParams {
    return {
      from: toIsoDate(query.from),
      to: toIsoDate(query.to),
      clientSlugs: query.clientSlugs.length ? [...query.clientSlugs] : undefined,
    };
  }

  private static figures(r: ClientFiguresResponse): ClientFigures {
    const amounts: Record<ClientFigureType, number> = { ...ZERO_AMOUNTS };
    for (const item of [...(r.revenue ?? []), ...(r.wallet ?? []), ...(r.outstanding ?? [])]) {
      if (item.type) amounts[item.type] = item.amount ?? 0;
    }
    return { clientSlug: r.clientSlug ?? '', currency: r.currency ?? '', amounts };
  }
}
