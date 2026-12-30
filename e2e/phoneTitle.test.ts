import { expect, test } from '@playwright/test';

// Not every browser can let the title follow the scrolling.
test('the title has its full size at the top of a page on a phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto('/more');
  const title = page.getByRole('heading', { level: 1 });
  await expect(title).toBeVisible();
  const scale = await title.evaluate(
    heading =>
      heading.getBoundingClientRect().height /
      (heading as HTMLElement).offsetHeight,
  );
  expect(scale).toBeCloseTo(1);
});
