import { expect, openAs, test } from '../support/fixtures';

test.describe('Operator - top-level routes', () => {
  test('Operator - rentals list opens with active and history tabs', async ({ page }) => {
    await openAs(page, 'operator', '');

    await expect(page).toHaveURL(/\/operator\/rentals$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Rentals' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Active' })).toBeVisible();
    await page.getByRole('tab', { name: 'History' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Rentals' })).toBeVisible();
  });

  test('Operator - return screen offers QR scan and point choices', async ({ page }) => {
    await openAs(page, 'operator', 'return');

    await expect(page.getByRole('heading', { name: 'Equipment Return' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Scan equipment QR/ })).toBeVisible();
  });

  test('Operator - cash screen opens', async ({ page }) => {
    await openAs(page, 'operator', 'cash');

    await expect(page).toHaveURL(/\/operator\/cash$/);
    await expect(page.getByRole('main')).toBeVisible();
  });

  test('Operator - damage reports screen opens', async ({ page }) => {
    await openAs(page, 'operator', 'damage-reports');

    await expect(page.getByRole('main')).toBeVisible();
  });

  test('Operator - profile settings open on the account tab', async ({ page }) => {
    await openAs(page, 'operator', 'profile');

    await expect(page).toHaveURL(/\/operator\/profile\/account$/);
    await expect(page.getByRole('button', { name: 'Save' })).toBeVisible();
  });
});
