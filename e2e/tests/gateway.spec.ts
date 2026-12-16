import { expect, test } from '../support/fixtures';

test.describe('Gateway - landing page', () => {
  test('Gateway - landing loads with entry points to every app', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1, name: 'Bike Rental' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Open administrator dashboard' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Open operator dashboard' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Open platform dashboard' })).toBeVisible();
  });
});
