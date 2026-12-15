import { expect, openAs, test, uniqueName } from '../support/fixtures';

test.describe('Admin - create dialogs', () => {
  test('Admin - equipment type dialog validates then creates a row', async ({ page }) => {
    const name = uniqueName('E2E Type');
    const slug = `E2E-${Date.now().toString(36).toUpperCase()}`;
    await openAs(page, 'admin', 'equipment-types');

    await page.getByRole('button', { name: 'New Equipment Type' }).click();
    const dialog = page.getByRole('dialog', { name: 'Create' });
    const save = dialog.getByRole('button', { name: 'Save' });
    const slugField = dialog.getByRole('textbox', { name: 'Slug' });
    const nameField = dialog.getByRole('textbox', { name: 'Name' });

    await test.step('Empty required fields show validation errors and block saving', async () => {
      await expect(save).toBeDisabled();
      await slugField.focus();
      await nameField.focus();
      await dialog.getByRole('textbox', { name: 'Description' }).focus();
      await expect(dialog.getByText('Name is required')).toBeVisible();
      await expect(save).toBeDisabled();
    });

    await test.step('An invalid slug is rejected', async () => {
      await slugField.fill('bad slug');
      await nameField.focus();
      await expect(
        dialog.getByText('Only uppercase letters, numbers, hyphens and underscores'),
      ).toBeVisible();
      await expect(save).toBeDisabled();
    });

    await test.step('Valid data saves, closes the dialog and lists the new type', async () => {
      await slugField.fill(slug);
      await nameField.fill(name);
      await expect(save).toBeEnabled();
      await save.click();
      await expect(dialog).toBeHidden();
      await expect(page.getByRole('main').getByText(name)).toBeVisible();
    });
  });

  test('Admin - tariff dialog requires a name before it can be saved', async ({ page }) => {
    await openAs(page, 'admin', 'tariffs');

    await page.getByRole('button', { name: 'New Tariff' }).click();
    const dialog = page.getByRole('dialog', { name: 'Create Tariff' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Save' })).toBeDisabled();

    await dialog.getByRole('textbox', { name: 'Name' }).focus();
    await dialog.getByRole('textbox', { name: 'Description' }).focus();
    await expect(dialog.getByText('Name is required')).toBeVisible();

    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toBeHidden();
  });
});
