import { randomUUID } from 'node:crypto';
import { API_ORIGIN, USERS } from './fixtures';

export const SEED = {
  typeSlug: 'E2E-BIKE',
  typeName: 'E2E Bike',
  pointSlug: 'E2E-POINT',
  pointName: 'E2E Point',
  tariffName: 'E2E Hourly',
  agreementTitle: 'E2E Agreement',
  hourlyPrice: 5,
  riga: { geoLocationId: 456172, timeZone: 'Europe/Riga' },
} as const;

type Json = Record<string, unknown>;

async function devToken(app: 'admin' | 'operator'): Promise<string> {
  const response = await fetch(`${API_ORIGIN}/api/dev/auth/tokens`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      clientId: app === 'admin' ? 'bike-rental-admin' : 'bike-rental-operator',
      roles: [USERS[app].role],
      username: USERS[app].user,
    }),
  });
  if (!response.ok) {
    throw new Error(`dev token request failed: ${response.status}`);
  }
  return ((await response.json()) as { access_token: string }).access_token;
}

const adminToken = (): Promise<string> => devToken('admin');

async function call(
  bearer: string,
  method: string,
  path: string,
  body?: Json,
  tolerated: readonly number[] = [],
  extraHeaders: Record<string, string> = {},
): Promise<unknown> {
  const response = await fetch(`${API_ORIGIN}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${bearer}`,
      'Content-Type': 'application/json',
      ...extraHeaders,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok && !tolerated.includes(response.status)) {
    throw new Error(`${method} ${path} -> ${response.status} ${await response.text()}`);
  }
  return response.status === 204 || !response.headers.get('content-type')?.includes('json')
    ? undefined
    : response.json();
}

/**
 * Idempotently creates the reference data the rental flows need in the (local, dev-profile)
 * Globex tenant: a rental point, an equipment type and an hourly tariff.
 */
export async function ensureBaseData(): Promise<void> {
  const token = await adminToken();

  await call(
    token,
    'POST',
    '/api/points',
    {
      slug: SEED.pointSlug,
      name: SEED.pointName,
      geoLocationId: SEED.riga.geoLocationId,
      timeZone: SEED.riga.timeZone,
      contacts: { primaryPhone: '+37120000000' },
    },
    [409],
  );
  await call(token, 'PATCH', `/api/points/${SEED.pointSlug}/status`, { status: 'ACTIVE' }, [409]);
  await call(
    token,
    'POST',
    '/api/equipment-types',
    { slug: SEED.typeSlug, name: SEED.typeName },
    [409],
  );

  const tariffs = (await call(token, 'GET', '/api/tariffs?size=100')) as {
    items: { id: number; name: string; status: string }[];
  };
  let tariff = tariffs.items.find((item) => item.name === SEED.tariffName);
  if (!tariff) {
    tariff = (await call(token, 'POST', '/api/tariffs', {
      name: SEED.tariffName,
      equipmentTypeSlug: SEED.typeSlug,
      pricingType: 'FLAT_HOURLY',
      params: {
        hourlyPrice: SEED.hourlyPrice,
        minimumDurationMinutes: 5,
        minimumDurationSurcharge: 1,
      },
      validFrom: '2026-01-01',
    })) as { id: number; name: string; status: string };
  }
  if (tariff.status !== 'ACTIVE') {
    await call(token, 'PATCH', `/api/tariffs/${tariff.id}/activate`);
  }

  const agreements = (await call(token, 'GET', '/api/agreements')) as {
    id: number;
    title: string;
    status: string;
  }[];
  if (!agreements.some((agreement) => agreement.status === 'ACTIVE')) {
    const draft =
      agreements.find((agreement) => agreement.title === SEED.agreementTitle) ??
      ((await call(token, 'POST', '/api/agreements', {
        title: SEED.agreementTitle,
        content: 'E2E rental agreement text',
      })) as { id: number });
    await call(token, 'PATCH', `/api/agreements/${draft.id}/activate`);
  }
}

export async function createEquipment(
  uid: string,
  model = 'E2E Model',
  conditionSlug: 'GOOD' | 'BROKEN' = 'GOOD',
): Promise<void> {
  await call(await adminToken(), 'POST', '/api/equipments', {
    uid,
    serialNumber: `SN-${uid}`,
    typeSlug: SEED.typeSlug,
    model,
    commissionedAt: '2026-01-01',
    condition: 'Fine',
    conditionSlug,
    pointSlug: SEED.pointSlug,
  });
}

export interface SeededCustomer {
  id: string;
  phone: string;
  displayName: string;
}

export async function createCustomer(
  firstName: string,
  lastName: string,
  balance = 0,
): Promise<SeededCustomer> {
  const phone = `3752${Math.floor(Math.random() * 1e8)
    .toString()
    .padStart(8, '0')}`;
  const created = (await call(await adminToken(), 'POST', '/api/customers', {
    phone,
    firstName,
    lastName,
  })) as { id: string };

  if (balance > 0) {
    await call(
      await devToken('operator'),
      'POST',
      '/api/finance/deposits',
      {
        idempotencyKey: randomUUID(),
        customerId: created.id,
        amount: balance,
        paymentMethod: 'CASH',
      },
      [],
      { 'X-Point-Slug': SEED.pointSlug },
    );
  }
  return { id: created.id, phone, displayName: `${firstName} ${lastName}` };
}
