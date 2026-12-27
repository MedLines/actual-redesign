import { expect, type Page, test } from '@playwright/test';

import { findProblems } from './accessibility';

const pages = [
  '/budget',
  '/accounts/all',
  '/accounts/checking',
  '/schedules',
  '/payees',
  '/rules',
  '/tags',
  '/reports',
  '/reports/view/net-worth',
  '/bank-sync',
  '/settings',
  '/files',
  '/files/new',
  '/welcome',
];

/** Whether the page scrolls sideways. */
const isTooWide = (page: Page) =>
  page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement;
    return scrollWidth > clientWidth;
  });

/** Chooses the dark theme, as the settings do. */
const chooseDark = (page: Page) =>
  page.addInitScript(() => {
    window.localStorage.setItem(
      'sample-budget/home/v1/chosen-on-device',
      JSON.stringify({ theme: 'dark' }),
    );
  });

for (const theme of ['light', 'dark'] as const) {
  test.describe(theme, () => {
    // The device is dark in both, because light is the default on every device.
    test.use({
      colorScheme: 'dark',
      contextOptions: { reducedMotion: 'reduce' },
    });

    for (const path of pages) {
      test(`${path} fits, works for everyone and logs no errors`, async ({
        page,
      }) => {
        const errors: string[] = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', message => {
          if (message.type() === 'error') errors.push(message.text());
        });

        if (theme === 'dark') await chooseDark(page);
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await page.waitForLoadState('networkidle');
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

        expect(await isTooWide(page)).toBe(false);
        expect(await findProblems(page)).toEqual([]);
        expect(errors).toEqual([]);
      });
    }
  });
}

for (const data of ['worst', 'empty']) {
  for (const path of ['/budget', '/accounts/all', '/schedules', '/reports']) {
    test(`${path} fits with ${data} data`, async ({ page }) => {
      await page.goto(`${path}?data=${data}`);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await isTooWide(page)).toBe(false);
    });
  }
}

/** What stands past the end of its own row, as when the columns need more room than the card has. */
const findSpills = (page: Page) =>
  page.locator('main [role="row"]').evaluateAll(rows =>
    rows.flatMap(row => {
      const end = row.getBoundingClientRect().right + 1;
      return [...row.querySelectorAll('[role="cell"], [role="cell"] button')]
        .filter(part => part.getBoundingClientRect().right > end)
        .map(part => part.textContent || part.getAttribute('aria-label'));
    }),
  );

for (const path of ['/budget', '/schedules', '/payees', '/rules', '/tags']) {
  test(`${path} keeps its columns inside the card on a laptop`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'A phone has lists in place of these tables.');
    await page.goto(path);
    await expect(page.getByRole('row').first()).toBeVisible();
    for (const width of [1181, 1280, 1366]) {
      await page.setViewportSize({ width, height: 800 });
      await expect.poll(() => findSpills(page)).toEqual([]);
    }
  });
}
