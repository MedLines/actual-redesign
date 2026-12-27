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

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme, contextOptions: { reducedMotion: 'reduce' } });

    for (const path of pages) {
      test(`${path} fits, works for everyone and logs no errors`, async ({
        page,
      }) => {
        const errors: string[] = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', message => {
          if (message.type() === 'error') errors.push(message.text());
        });

        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await page.waitForLoadState('networkidle');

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
