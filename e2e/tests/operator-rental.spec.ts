import type { Page } from '@playwright/test';
import { expect, openAs, test } from '../support/fixtures';
import { createCustomer, createEquipment, type SeededCustomer } from '../support/seed';

async function startRental(page: Page, customer: SeededCustomer, model: string): Promise<void> {
  await openAs(page, 'operator', 'rentals/new');

  await test.step('Pick the customer by phone', async () => {
    await page.getByRole('combobox', { name: /Search customer by phone/ }).fill(customer.phone);
    await page.getByRole('option', { name: new RegExp(customer.displayName) }).click();
    await expect(page.getByRole('button', { name: new RegExp(customer.phone) })).toBeVisible();
  });

  await test.step('Add equipment and see the calculated price', async () => {
    await page.getByRole('combobox', { name: 'Equipment' }).fill(model);
    await page.getByRole('option', { name: new RegExp(model) }).click();
    await expect(page.getByRole('button', { name: /Show details/ })).toContainText(/5/);
    await expect(page.getByText('Total Cost').locator('xpath=..')).toContainText(/5/);
    await expect(page.getByRole('button', { name: 'Next' })).toBeEnabled();
  });
}

async function signAgreement(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('heading', { name: 'Rental Agreement' })).toBeVisible();
  await page.getByRole('checkbox', { name: /I confirm that I have read/ }).check();

  const box = await page.locator('canvas').boundingBox();
  if (!box) {
    throw new Error('signature pad is not rendered');
  }
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + 120, box.y + 60, { steps: 8 });
  await page.mouse.move(box.x + 60, box.y + 90, { steps: 8 });
  await page.mouse.up();
  await page.getByRole('button', { name: 'Sign', exact: true }).click();
}

test.describe('Operator - new rental flow', () => {
  let customer: SeededCustomer;
  let model: string;

  test.beforeEach(async () => {
    const stamp = `${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;
    model = `Zebra${stamp}`;
    customer = await createCustomer('Rental', `Flow${stamp}`, 100);
    await createEquipment(`E2E${stamp}`.toUpperCase(), model);
  });

  test('Operator - new rental calculates the price for a customer and equipment', async ({
    page,
  }) => {
    await startRental(page, customer, model);

    await expect(page.getByText('Balance after payment').locator('xpath=..')).toContainText(/95/);
  });

  test('Operator - full lifecycle: create, sign the agreement, return and complete', async ({
    page,
  }) => {
    await startRental(page, customer, model);
    await signAgreement(page);

    await test.step('Rental becomes active after signing', async () => {
      await expect(page).toHaveURL(/\/operator\/rentals\/\d+$/);
      await expect(page.getByText('Active', { exact: true })).toBeVisible();
    });

    await test.step('Return the equipment and complete the rental', async () => {
      await page
        .getByRole('button', { name: /Show details/ })
        .getByRole('checkbox')
        .check();
      await page.getByRole('button', { name: 'Calculate' }).click();
      await expect(page.getByRole('heading', { name: 'Confirm equipment return' })).toBeVisible();
      await page.getByRole('button', { name: 'Complete rental' }).click();
      await expect(page.getByText('Completed', { exact: true })).toBeVisible();
    });
  });
});
