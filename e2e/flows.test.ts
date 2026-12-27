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

test('the month bar goes back in time and returns', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'A phone shows one month with an arrow on each side.');
  await page.goto('/budget');
  const months = page.getByRole('group', { name: 'Month', exact: true });
  const back = months.getByRole('button', { name: 'Back to Dec 2026' });
  await expect(back).toBeHidden();
  await months.getByRole('button', { name: 'Earlier months' }).click();
  await expect(back).toBeInViewport();
  await back.click();
  await expect(back).toBeHidden();
  await expect(months.locator('[aria-current=true]')).toContainText('December');
});

test('a pop-up changes size without a jump', async ({ page, isMobile }) => {
  test.skip(isMobile, 'On a phone it stands at the bottom.');
  await page.goto('/schedules?dialog=schedule');
  const dialog = page.getByRole('dialog', { name: 'Add schedule' });
  const title = dialog.getByRole('heading', { name: 'Add schedule' });
  const button = dialog.getByRole('button', { name: 'Add schedule' });
  await expect(button).toBeVisible();
  // It comes in with a little movement of its own.
  await page.waitForTimeout(600);
  const before = await title.boundingBox();
  const tall = await button.boundingBox();
  for (const tab of ['Transactions', 'Details']) {
    await dialog.getByText(tab, { exact: true }).click();
    // In the middle of the movement as well as after it.
    for (const wait of [80, 600]) {
      await page.waitForTimeout(wait);
      expect((await title.boundingBox())?.y).toBe(before?.y);
      const hasScrollbar = await dialog.evaluate(
        element => (element as HTMLElement).offsetWidth > element.clientWidth,
      );
      expect(hasScrollbar).toBe(false);
    }
  }
  expect((await button.boundingBox())?.y).toBe(tall?.y);
});

test('two quick presses in the sidebar end at the second page', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'The sidebar is for wide windows.');
  await page.goto('/budget');
  await page.getByRole('row').first().waitFor();
  await page.getByRole('link', { name: 'Settings' }).click();
  // The first page is still coming in.
  await page.waitForTimeout(120);
  await page.getByRole('link', { name: 'Reports' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Reports');
  await page.waitForTimeout(700);
  const highlight = await page
    .locator('[data-marks="pages"] [data-mark]')
    .evaluate(mark => ({
      name: mark.textContent,
      way: getComputedStyle(mark, '::before').transform,
    }));
  expect(highlight).toEqual({ name: 'Reports', way: 'none' });
});

test('nothing moves after a key', async ({ page, isMobile }) => {
  test.skip(isMobile, 'A phone has no keys.');
  await page.goto('/budget');
  await page.getByRole('row').first().waitFor();
  const movements = () =>
    page.evaluate(
      () =>
        document
          .getAnimations()
          .filter(({ timeline }) => timeline === document.timeline).length,
    );
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('[data-mark]').last()).toContainText('November');
  expect(await movements()).toBe(0);
  await page.keyboard.press('n');
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(await movements()).toBe(0);
});

test('with less movement a pop-up only fades', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/budget');
  const add = page.getByRole('button', { name: 'Add transaction' }).first();
  await add.waitFor();
  await page.evaluate(() => {
    const seen = new Set<string>();
    const look = () => {
      for (const { effect } of document.getAnimations()) {
        if (!(effect instanceof KeyframeEffect)) continue;
        if (!effect.target?.closest('[data-moves="dialog"]')) continue;
        for (const frame of effect.getKeyframes())
          for (const name of ['opacity', 'transform'])
            if (name in frame) seen.add(name);
      }
      document.body.dataset.changes = [...seen].join();
      requestAnimationFrame(look);
    };
    look();
  });
  await add.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.locator('body')).toHaveAttribute('data-changes', 'opacity');
});
