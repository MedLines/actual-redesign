import { expect, test } from '@playwright/test';

test('money given to a category leaves To Budget, and Undo brings it back', async ({
  page,
}) => {
  await page.goto('/budget');
  await expect(page.getByText('$148.00').first()).toBeVisible();
  await page.getByRole('button', { name: /^Assign/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Assign to a category' });
  await dialog.getByLabel('Amount').fill('48');
  await dialog.getByRole('button', { name: /^Groceries/ }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText('$100.00').first()).toBeVisible();

  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByText('$148.00').first()).toBeVisible();
});

test('a name can be typed key by key', async ({ page }) => {
  await page.goto('/budget?dialog=transaction');
  const dialog = page.getByRole('dialog', { name: 'Add transaction' });
  const payee = dialog.getByRole('combobox', { name: 'Payee' });
  await payee.click();
  await page.keyboard.type('Netflix', { delay: 40 });
  await expect(payee).toHaveValue('Netflix');
  await page.keyboard.press('Enter');
  const category = dialog.getByRole('combobox', { name: 'Category' });
  await category.click();
  await page.keyboard.type('Groc', { delay: 40 });
  await page.keyboard.press('Enter');
  await expect(category).toHaveValue('Groceries');
});

test('a new transaction is still there after a reload', async ({ page }) => {
  await page.goto('/budget?dialog=transaction');
  const dialog = page.getByRole('dialog', { name: 'Add transaction' });
  await dialog.getByLabel('Amount').fill('8712.34');
  await dialog.getByRole('button', { name: 'Add transaction' }).click();
  await expect(dialog).toBeHidden();

  await page.goto('/accounts/checking');
  await expect(page.getByText('8,712.34').first()).toBeVisible();
  await page.reload();
  await expect(page.getByText('8,712.34').first()).toBeVisible();
});

test('hiding amounts moves nothing', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The button is in the sidebar.');
  await page.goto('/budget');
  const rows = page.getByRole('row');
  await expect(rows.first()).toBeVisible();
  const boxesOf = () =>
    rows.evaluateAll(all =>
      all.map(row => {
        const { top, height } = row.getBoundingClientRect();
        return [Math.round(top), Math.round(height)];
      }),
    );
  const before = await boxesOf();
  await page.getByRole('button', { name: 'Hide amounts' }).click();
  await expect(
    page.getByRole('button', { name: 'Show amounts' }),
  ).toBeVisible();
  expect(await boxesOf()).toEqual(before);
});

test('a press is followed by movement that can be seen', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'The sidebar is for wide windows.');
  await page.goto('/budget');
  await page.getByRole('row').first().waitFor();
  await page.evaluate(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      const movement = animate.apply(this, args);
      const { duration } = movement.effect?.getTiming() ?? {};
      document.body.dataset.longest = String(
        Math.max(Number(document.body.dataset.longest ?? 0), Number(duration)),
      );
      return movement;
    };
  });
  await page.getByRole('link', { name: 'Payees' }).click();
  await expect(page.getByRole('heading', { name: 'Payees' })).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => Number(document.body.dataset.longest ?? 0)))
    .toBeGreaterThan(200);
});
