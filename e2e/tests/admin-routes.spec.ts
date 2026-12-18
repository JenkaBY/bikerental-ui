import type { Page } from '@playwright/test';
import { APP_URLS, devLogin, expect, test } from '../support/fixtures';

interface AdminRoute {
  path: string;
  dataRequest: RegExp;
  ready: (page: Page) => ReturnType<Page['locator']>;
}

const main = (page: Page) => page.getByRole('main');

const ROUTES: readonly AdminRoute[] = [
  {
    path: 'equipment',
    dataRequest: /\/api\/equipments\?/,
    ready: (page) => main(page).getByRole('button', { name: 'New Equipment', exact: true }),
  },
  {
    path: 'equipment-types',
    dataRequest: /\/api\/equipment-types$/,
    ready: (page) => main(page).getByRole('button', { name: 'New Equipment Type' }),
  },
  {
    path: 'tariffs',
    dataRequest: /\/api\/tariffs\?/,
    ready: (page) => main(page).getByRole('button', { name: 'New Tariff' }),
  },
  {
    path: 'agreements',
    dataRequest: /\/api\/agreements$/,
    ready: (page) => main(page).getByRole('button', { name: 'New Template' }),
  },
  {
    path: 'customers',
    dataRequest: /\/api\/customers/,
    ready: (page) => main(page).getByRole('button', { name: 'New Customer' }),
  },
  {
    path: 'rentals',
    dataRequest: /\/api\/rentals\?/,
    ready: (page) => main(page).getByRole('button', { name: 'Filters' }),
  },
  {
    path: 'transactions',
    dataRequest: /\/api\/finance\/transactions\?/,
    ready: (page) => main(page).getByRole('button', { name: 'Filters' }),
  },
  {
    path: 'damage-reports',
    dataRequest: /\/api\/maintenance\/damage-reports\?/,
    ready: (page) => main(page).getByRole('button', { name: 'Filters' }),
  },
  {
    path: 'users',
    dataRequest: /\/api\/auth\/users/,
    ready: (page) => main(page).getByRole('button', { name: 'New User' }),
  },
  {
    path: 'points',
    dataRequest: /\/api\/points\?/,
    ready: (page) => main(page).getByRole('button', { name: 'New Point' }),
  },
  {
    path: 'analytics',
    dataRequest: /\/api\/analytics\/revenue\//,
    ready: (page) => main(page).getByRole('heading', { name: 'Rental revenue' }),
  },
  {
    path: 'business/profile',
    dataRequest: /\/api\/business$/,
    ready: (page) => main(page).getByRole('button', { name: 'Edit details' }),
  },
  {
    path: 'business/settings',
    dataRequest: /\/api\/business-settings$/,
    ready: (page) => main(page).getByRole('table'),
  },
  {
    path: 'usage',
    dataRequest: /\/api\/usage$/,
    ready: (page) => main(page).getByRole('heading', { name: 'Subscription usage' }),
  },
  {
    path: 'exports',
    dataRequest: /\/api\/exports$/,
    ready: (page) => main(page).getByRole('heading', { name: 'Data export' }),
  },
  {
    path: 'profile',
    dataRequest: /\/api\/auth\/me$/,
    ready: (page) => main(page).getByRole('button', { name: 'Save' }),
  },
];

test.describe('Admin - top-level routes', () => {
  test.beforeEach(async ({ page }) => {
    await devLogin(page, 'admin');
  });

  for (const route of ROUTES) {
    test(`Admin - ${route.path} opens, loads data and renders without errors`, async ({ page }) => {
      const dataResponse = page.waitForResponse(
        (response) =>
          route.dataRequest.test(response.url()) && response.request().method() === 'GET',
      );
      await page.goto(new URL(route.path, APP_URLS.admin).toString(), { waitUntil: 'commit' });

      expect((await dataResponse).ok()).toBe(true);
      await expect(route.ready(page)).toBeVisible();
      await expect(page).toHaveURL(new RegExp(`/admin/${route.path}`));
    });
  }

  test('Admin - sidebar navigation reaches every section', async ({ page }) => {
    await expect(page.getByRole('navigation').getByRole('link')).toHaveCount(14);
    await page.getByRole('navigation').getByRole('link', { name: 'Customers' }).click();
    await expect(page).toHaveURL(/\/admin\/customers/);
    await page.getByRole('navigation').getByRole('link', { name: 'Tariffs' }).click();
    await expect(page).toHaveURL(/\/admin\/tariffs/);
  });
});
