import { expect, openAs, test } from '../support/fixtures';
import { createCustomer, createEquipment } from '../support/seed';

test.describe('Admin - lists and detail views', () => {
  test('Admin - equipment condition filter narrows rows and a row opens the edit dialog', async ({
    page,
  }) => {
    const stamp = `${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;
    const goodModel = `Good${stamp}`;
    const brokenModel = `Broken${stamp}`;
    // The list is sorted by UID ascending and paged; a descending numeric prefix keeps the newest
    // units on the first page however much data earlier runs left behind.
    const uidPrefix = `0${(9e12 - Date.now()).toString()}`;
    await createEquipment(`${uidPrefix}G`, goodModel, 'GOOD');
    await createEquipment(`${uidPrefix}B`, brokenModel, 'BROKEN');

    await openAs(page, 'admin', 'equipment');
    await expect(page.getByRole('row', { name: new RegExp(goodModel) })).toBeVisible();

    await test.step('Filter by the Broken condition', async () => {
      await page.getByRole('combobox', { name: 'Condition' }).click();
      await page.getByRole('option', { name: 'Broken' }).click();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('listbox')).toBeHidden();
      await expect(page.getByRole('row', { name: new RegExp(brokenModel) })).toBeVisible();
      await expect(page.getByRole('row', { name: new RegExp(goodModel) })).toHaveCount(0);
    });

    await test.step('Open the edit dialog of the row', async () => {
      await page
        .getByRole('row', { name: new RegExp(brokenModel) })
        .getByRole('button')
        .click();
      const dialog = page.getByRole('dialog', { name: 'Edit' });
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole('textbox', { name: 'Model' })).toHaveValue(brokenModel);
      await dialog.getByRole('button', { name: 'Cancel' }).click();
      await expect(dialog).toBeHidden();
    });
  });

  test('Admin - customers search narrows the list and a row opens the customer card', async ({
    page,
  }) => {
    const stamp = `${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;
    const customer = await createCustomer('Card', `Holder${stamp}`);

    await openAs(page, 'admin', 'customers');
    await page.getByRole('textbox', { name: 'Search by phone' }).fill(customer.phone.slice(-6));
    const row = page.getByRole('row', { name: new RegExp(customer.phone) });
    await expect(row).toBeVisible();
    await expect(page.getByRole('main').getByRole('row')).toHaveCount(2);

    await row.click();
    await expect(page).toHaveURL(/\/admin\/customers\/[0-9a-f-]+\/profile$/);
    await expect(page.getByRole('button', { name: 'Back to customers' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Profile' })).toBeVisible();
    await expect(page.getByRole('definition').filter({ hasText: customer.phone })).toBeVisible();
    await page.getByRole('tab', { name: 'Transactions' }).click();
    await expect(page).toHaveURL(/\/transactions$/);
  });

  test('Admin - analytics renders the revenue chart canvas', async ({ page }) => {
    await openAs(page, 'admin', 'analytics');

    await expect(page.getByRole('heading', { name: 'Net wallet movement' })).toBeVisible();
    await expect(page.getByRole('main').locator('canvas').first()).toBeVisible();
    await page.getByRole('tab', { name: 'By Point' }).click();
    await expect(page.getByRole('tab', { name: 'By Point' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });
});
