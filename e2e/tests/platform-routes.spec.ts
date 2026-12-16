import { expect, openAs, test } from '../support/fixtures';

test.describe('Platform - top-level routes', () => {
  test('Platform - managers list shows the signed-in manager', async ({ page }) => {
    await openAs(page, 'platform', '');

    await expect(page).toHaveURL(/\/platform\/managers$/);
    await expect(page.getByRole('button', { name: 'New Platform Manager' })).toBeVisible();
    await expect(page.getByRole('row', { name: /dev\.platform@dev/ })).toBeVisible();
  });

  test('Platform - clients list filters by search text', async ({ page }) => {
    await openAs(page, 'platform', 'clients');

    await expect(page.getByRole('button', { name: 'New Client' })).toBeVisible();
    const rows = page.getByRole('main').getByRole('row');
    await expect(rows.nth(1)).toBeVisible();
    await page.getByRole('textbox', { name: 'Search' }).fill('globex');
    await expect(page.getByRole('cell', { name: 'GLOBEX', exact: true })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'closed-co', exact: true })).toHaveCount(0);
  });

  test('Platform - usage recounts list opens', async ({ page }) => {
    await openAs(page, 'platform', 'recounts');

    await expect(page.getByRole('main').getByRole('table')).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Requested by' })).toBeVisible();
  });

  test('Platform - settings open with the values and history tabs', async ({ page }) => {
    await openAs(page, 'platform', 'settings');

    await expect(page).toHaveURL(/\/platform\/settings\/values$/);
    await expect(page.getByRole('tab', { name: 'Settings' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Change history' })).toBeVisible();
  });
});
