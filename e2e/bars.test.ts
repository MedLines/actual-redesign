import { expect, type Locator, type Page, test } from '@playwright/test';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

/** How many lines someone sees along the middle of a bar, from a share of its width to its end. */
async function countLines(page: Page, bar: Locator, from: number) {
  const picture = (await bar.screenshot()).toString('base64');
  // Read on an empty page, where no rule of the app keeps the picture out.
  const reader = await page.context().newPage();
  const lines = await reader.evaluate(
    async ([source, start]) => {
      const image = new Image();
      image.src = `data:image/png;base64,${source}`;
      await image.decode();
      const { width, height } = image;
      const canvas = Object.assign(document.createElement('canvas'), {
        width,
        height,
      });
      const context = canvas.getContext('2d');
      if (!context) return 0;
      context.drawImage(image, 0, 0);
      const first = Math.ceil(width * start);
      const { data } = context.getImageData(
        first,
        Math.floor(height / 2),
        width - first,
        1,
      );
      const tones = Array.from({ length: width - first }, (_, x) =>
        [0, 1, 2].reduce((sum, part) => sum + (data[x * 4 + part] ?? 0), 0),
      );
      const middle = (Math.min(...tones) + Math.max(...tones)) / 2;
      // Without a real difference it is one plain colour.
      if (Math.max(...tones) - Math.min(...tones) < 20) return 0;
      return tones.filter(
        (tone, x) => tone < middle && (tones[x - 1] ?? middle) >= middle,
      ).length;
    },
    [picture, from] as const,
  );
  await reader.close();
  return lines;
}

/** The first bar on the page with ticks, or with stripes, that is at most half full, and how wide it is. */
async function findBar(page: Page, wanted: 'ticks' | 'stripes') {
  await page.goto('/budget');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const all = page.locator('[data-hue]');
  const index = await all.evaluateAll(
    (parts, lines) =>
      parts.findIndex(part => {
        const { width } = part.getBoundingClientRect();
        const fill =
          part.querySelector(':scope > svg + span')?.getBoundingClientRect()
            .width ?? 0;
        const isDrawn =
          lines === 'ticks'
            ? part.querySelector(':scope > svg')
            : getComputedStyle(part).backgroundImage.startsWith('repeating');
        return isDrawn && width > 60 && fill < width / 2;
      }),
    wanted,
  );
  expect(index).toBeGreaterThan(-1);
  const bar = all.nth(index);
  // On a phone the bar at the bottom would lie over it.
  await bar.evaluate(part => part.scrollIntoView({ block: 'center' }));
  return { bar, width: (await bar.boundingBox())?.width ?? 0 };
}

test('the empty part of a bar has all its ticks', async ({ page }) => {
  const { bar, width } = await findBar(page, 'ticks');
  // A tick every 6 pixels.
  const ticks = (width * 0.45) / 6;
  expect(await countLines(page, bar, 0.55)).toBeGreaterThan(ticks * 0.8);
});

/** Of every bar with ticks: how long it is and how long its track is. */
const readBars = (page: Page) =>
  page.locator('[data-hue] > svg + span').evaluateAll(bars =>
    bars.map(bar => {
      const track = bar.parentElement;
      if (!track) throw new Error('A bar without its track');
      const { left, width } = track.getBoundingClientRect();
      return {
        end: bar.getBoundingClientRect().right - left,
        track: width,
      };
    }),
  );

test('a bar ends three pixels before a tick, in every bar', async ({
  page,
}) => {
  await page.goto('/budget');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const bars = await readBars(page);
  const open = bars.filter(bar => bar.end < bar.track - 1);
  expect(open.length).toBeGreaterThan(3);
  for (const bar of open) {
    const beforeTick = (Math.round(bar.end * 10) / 10 + 3) % 6;
    expect(Math.min(beforeTick, 6 - beforeTick)).toBeLessThan(0.2);
  }
});

test.describe('while a bar moves', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });

  test('its end uncovers the ticks and stays in its track', async ({
    page,
  }) => {
    await page.goto('/budget');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    // Half way, every time, however fast this computer is.
    await page.evaluate(() => {
      const animate = Element.prototype.animate;
      Element.prototype.animate = function (...args) {
        const movement = animate.apply(this, args);
        if (this.closest('[data-hue]')) {
          movement.pause();
          movement.currentTime = 90;
        }
        return movement;
      };
    });
    // The strip starts a year back, so its second November is the last month. A phone has an arrow for it.
    await page
      .getByRole('button', { name: /^November/ })
      .nth(1)
      .or(page.getByRole('button', { name: 'Previous month' }))
      .click();
    await expect
      .poll(() =>
        page
          .locator('[data-hue] > svg')
          .evaluateAll(
            all => all.filter(ticks => ticks.getAnimations().length > 0).length,
          ),
      )
      .toBeGreaterThan(3);
    const moving = await page
      .locator('[data-hue] > svg + span')
      .evaluateAll(bars =>
        bars.flatMap(bar => {
          const ticks = bar.previousElementSibling;
          if (!ticks || ticks.getAnimations().length === 0) return [];
          const track = ticks.getBoundingClientRect();
          return {
            end: bar.getBoundingClientRect().right - track.left,
            track: track.width,
            uncovered: parseFloat(
              getComputedStyle(ticks).clipPath.split(' ').at(-1) ?? '',
            ),
          };
        }),
      );
    expect(moving.length).toBeGreaterThan(3);
    for (const bar of moving) {
      expect(bar.end).toBeLessThanOrEqual(bar.track + 0.5);
      expect(Math.abs(bar.uncovered - bar.end - 1)).toBeLessThan(0.5);
    }
  });
});

test('the bar of an overspent category has all its stripes', async ({
  page,
}) => {
  const { bar, width } = await findBar(page, 'stripes');
  // The stripes lean, so there is one every 7 pixels along the bar.
  expect(await countLines(page, bar, 0)).toBeGreaterThan((width / 7.07) * 0.8);
});

test('a bar tells its numbers to a pointer and to the Tab key', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'A phone has the numbers in the category itself.');
  await page.goto('/budget');
  const bar = page
    .getByRole('row')
    .filter({ hasText: 'Groceries' })
    .getByRole('img', { name: /^Groceries, \d+% left, \$\d+ of \$\d+$/ });
  const words = (await bar.getAttribute('data-tip')) ?? '';
  const tip = page.getByText(words, { exact: true });
  await bar.hover();
  await expect(tip).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(tip).toBeHidden();

  await page
    .getByRole('row')
    .filter({ hasText: 'Groceries' })
    .getByRole('button', { name: 'Groceries' })
    .first()
    .focus();
  await page.keyboard.press('Tab');
  await expect(bar).toBeFocused();
  await expect(tip).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();
});

test('only one bar tells its numbers at a time', async ({ page, isMobile }) => {
  test.skip(isMobile, 'A phone has the numbers in the category itself.');
  await page.goto('/budget');
  const barOf = (name: string) =>
    page.getByRole('img', { name: new RegExp(`^${name}, `) });
  const tipOf = async (name: string) =>
    page.getByText((await barOf(name).getAttribute('data-tip')) ?? '', {
      exact: true,
    });
  await page.getByRole('button', { name: 'Groceries' }).first().focus();
  await page.keyboard.press('Tab');
  await expect(barOf('Groceries')).toBeFocused();
  await expect(await tipOf('Groceries')).toBeVisible();
  await barOf('Coffee').hover();
  await expect(await tipOf('Coffee')).toBeVisible();
  await expect(await tipOf('Groceries')).toBeHidden();
});
