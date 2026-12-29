import { expect, type Page, test } from '@playwright/test';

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

/**
 * Reloads the page, and returns how to go back to the one before it. The Firefox
 * of Playwright adds a step to the history with a reload, which the one people
 * use does not: microsoft/playwright#22640.
 */
async function reloadForBack(page: Page) {
  const countSteps = () => page.evaluate(() => window.history.length);
  const before = await countSteps();
  await page.reload();
  const added = (await countSteps()) - before;
  const isFirefox =
    page.context().browser()?.browserType().name() === 'firefox';
  expect(added).toBeLessThanOrEqual(isFirefox ? 1 : 0);
  return async () => {
    if (added === 1) await page.goBack();
    await page.goBack();
  };
}

test('Back and a reload keep the page someone was on', async ({ page }) => {
  await page.goto('/reports/view/net-worth');
  const title = page.getByRole('heading', { level: 1 });
  await expect(title).toHaveText('Net worth');
  await page.getByRole('link', { name: 'Budget', exact: true }).click();
  await expect(title).toHaveText(/Budget|December/);
  const goBack = await reloadForBack(page);
  await expect(title).toHaveText(/Budget|December/);
  await goBack();
  await expect(title).toHaveText('Net worth');
  await page.goForward();
  await expect(title).toHaveText(/Budget|December/);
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
  const highlight = page.locator('[data-marks="pages"] [data-mark]');
  await expect(highlight).toHaveText('Reports');
  // A slow computer draws the way there late, so this waits for its end.
  await expect
    .poll(() =>
      highlight.evaluate(mark => getComputedStyle(mark, '::before').transform),
    )
    .toBe('none');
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
    };
    const lookEveryFrame = () => {
      look();
      requestAnimationFrame(lookEveryFrame);
    };
    lookEveryFrame();
    // A slow browser can draw no frame while the pop-up fades in.
    new MutationObserver(look).observe(document.body, {
      subtree: true,
      childList: true,
      attributeFilter: ['data-entering'],
    });
  });
  await add.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.locator('body')).toHaveAttribute('data-changes', 'opacity');
});

test('one, two and three months leave the rows where they are', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'A phone shows one month');
  await page.goto('/budget');
  const group = page.getByRole('button', { name: 'Fold Food' });
  const category = page
    .getByRole('table')
    .getByRole('button', { name: 'Groceries', exact: true });
  const placeOf = async () => {
    const [card, name] = [
      await group.boundingBox(),
      await category.boundingBox(),
    ];
    return { card: card?.y, x: name?.x, y: name?.y };
  };
  await expect(category).toBeVisible();
  const start = await placeOf();
  for (const count of ['2 months', '3 months', '1 month']) {
    await page.getByRole('radio', { name: count }).click({ force: true });
    await expect(
      page.getByRole('columnheader', { name: 'Budgeted' }),
    ).toHaveCount(parseInt(count, 10));
    expect(await placeOf()).toEqual(start);
  }
});

test('another month changes the numbers and leaves the table standing', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'A phone has no table');
  await page.goto('/budget');
  const row = page.getByRole('row').filter({ hasText: 'Coffee' });
  await expect(row).toContainText('$12');
  const cells = await row.getByRole('cell').elementHandles();
  await page
    .getByRole('button', { name: /^November/ })
    .last()
    .click();
  await expect(
    page.getByRole('heading', { name: 'November', exact: true }),
  ).toBeVisible();
  for (const cell of cells) {
    expect(await cell.evaluate(element => element.isConnected)).toBe(true);
  }
});

test('another choice changes what a card says and leaves the card', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'A phone opens a panel');
  await page.goto('/payees');
  const side = page.locator('aside').last();
  await page.getByRole('button', { name: 'Canteen', exact: true }).click();
  await expect(side.getByRole('textbox', { name: 'Name' })).toHaveValue(
    'Canteen',
  );
  const chart = await side.locator('figure').first().elementHandle();
  await page.getByRole('button', { name: 'Uniqlo', exact: true }).click();
  await expect(side.getByRole('textbox', { name: 'Name' })).toHaveValue(
    'Uniqlo',
  );
  expect(await chart?.evaluate(element => element.isConnected)).toBe(true);
});

test('another page never makes a phone show more than its width', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Only a phone has the bar at the bottom');
  await page.goto('/budget');
  const accounts = page
    .getByRole('navigation', { name: 'Pages' })
    .getByRole('link', { name: 'Accounts' });
  await expect(accounts).toBeVisible();
  const width = await page.evaluate(() => window.innerWidth);
  const widest = page.evaluate(
    () =>
      new Promise<number>(resolve => {
        let most = 0;
        let frames = 0;
        const look = () => {
          most = Math.max(most, window.innerWidth);
          if (++frames < 60) requestAnimationFrame(look);
          else resolve(most);
        };
        look();
      }),
  );
  await accounts.tap();
  expect(await widest).toBe(width);
});

test('a pop-up from a link closes like any other', async ({ page }) => {
  await page.goto('/budget?dialog=transaction');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const isLeaving = dialog.evaluate(
    element =>
      new Promise<boolean>(resolve => {
        const box = element.closest('[data-moves="dialog"]');
        new MutationObserver(() => {
          if (box?.hasAttribute('data-exiting')) resolve(true);
          else if (!box?.isConnected) resolve(false);
        }).observe(document.body, {
          subtree: true,
          childList: true,
          attributes: true,
        });
      }),
  );
  await dialog.getByRole('button', { name: 'Close' }).first().click();
  expect(await isLeaving).toBe(true);
  await expect(dialog).toBeHidden();
});

test('a filter opens with its list closed, and the list opens beside its field', async ({
  page,
}) => {
  await page.goto('/reports');
  await page.getByRole('button', { name: 'Filter', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Payee', exact: true }).click();
  const field = page.getByRole('dialog').getByRole('combobox');
  await expect(field).toBeFocused();
  // The dialog has stopped moving, as a list measures where its field is.
  await page.waitForTimeout(400);
  const list = page.getByRole('listbox');
  await expect(list).toBeHidden();

  await field.click();
  await expect(list).toBeVisible();
  const [fieldBox, listBox] = await Promise.all([
    field.boundingBox(),
    list.locator('..').boundingBox(),
  ]);
  expect(listBox?.x).toBeCloseTo(fieldBox?.x ?? 0, 0);
  // Under it, or above it where there is no room under it. Never over it.
  const { y = 0, height = 0 } = fieldBox ?? {};
  const { y: top = 0, height: tall = 0 } = listBox ?? {};
  expect(top >= y + height || top + tall <= y).toBe(true);
});

test('a row opens to be changed with its list closed', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'A phone opens a sheet.');
  await page.goto('/accounts/checking');
  await page.getByText('Souk El Rahma', { exact: true }).first().click();
  await expect(page.getByRole('combobox').first()).toBeFocused();
  await expect(page.getByRole('listbox')).toBeHidden();
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Categorize' }).first().click();
  await expect(page.getByRole('listbox')).toBeVisible();
});

test('a transfer has no category to pick, so nothing opens with its row', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'A phone opens a sheet.');
  await page.goto('/accounts/checking');
  const row = page
    .getByRole('row')
    .filter({ has: page.getByRole('checkbox') })
    .filter({ hasText: 'Transfer' });
  await row.first().getByText('Transfer', { exact: true }).click();
  await expect(
    page.getByRole('form', { name: 'Change this transaction' }),
  ).toBeVisible();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('listbox')).toBeHidden();
});

test('a folded group is only its header', async ({ page }) => {
  await page.setViewportSize({
    width: page.viewportSize()?.width ?? 0,
    height: 1600,
  });
  await page.goto('/rules');
  const button = page.getByRole('button', {
    name: 'Unfold From your schedules',
  });
  const card = page.locator('[data-moves="block"]').filter({ has: button });
  expect((await card.boundingBox())?.height).toBe(44);
});

test('the button that leads on is the last and the widest', async ({
  page,
}) => {
  for (const [path, back, on] of [
    ['/budget?dialog=add-account', 'Link a bank instead', 'Add account'],
    ['/files?dialog=import-budget', 'Cancel', 'Choose JSON file'],
  ] as const) {
    await page.goto(path);
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await page.waitForTimeout(400);
    const [backBox, onBox] = await Promise.all(
      [back, on].map(name =>
        // One of them is a link.
        dialog
          .locator('footer')
          .locator('a, button')
          .filter({ hasText: name })
          .boundingBox(),
      ),
    );
    const { x = 0, width = 0 } = backBox ?? {};
    expect(onBox?.x).toBeGreaterThan(x + width);
    expect(onBox?.width).toBeGreaterThan(width);
    const room = await dialog.locator('footer').boundingBox();
    expect((onBox?.x ?? 0) + (onBox?.width ?? 0)).toBeCloseTo(
      (room?.x ?? 0) + (room?.width ?? 0),
      0,
    );
  }
});

test('says that it is loading until the first page is there', async ({
  page,
}) => {
  const holdBack = async (files: RegExp) => {
    let letGo = () => undefined as void;
    const isLetGo = new Promise<void>(resolve => (letGo = resolve));
    await page.route(files, async route => {
      await isLetGo;
      await route.continue();
    });
    return letGo;
  };
  // The first page comes in a file of its own, after the app has started.
  const startPage = await holdBack(/\/assets\/(?!index-).*\.js/);
  const startApp = await holdBack(/\/assets\/index-.*\.js/);
  await page.goto('/budget', { waitUntil: 'commit' });
  const loading = page.locator('.loading');
  await expect(loading).toHaveCSS('opacity', '1');
  await expect(loading).toContainText('Loading the app…');

  const pageFile = page.waitForRequest(/\/assets\/(?!index-).*\.js/);
  startApp();
  await pageFile;
  await expect(loading).toHaveCSS('opacity', '1');
  await expect(loading).toBeVisible();

  startPage();
  await expect(page.getByText('To Budget').first()).toBeVisible();
  await expect(loading).toBeHidden();
});

test('says so when the code of the app does not arrive', async ({ page }) => {
  await page.route(/\/assets\/index-.*\.js/, route => route.abort());
  await page.goto('/budget');
  await expect(page.getByRole('alert')).toContainText('The app did not load.');
  await expect(page.getByText('Loading the app…')).toBeHidden();
  await page.unrouteAll();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('To Budget').first()).toBeVisible();
});

test('the budget can show only what needs money, and Back shows all of it', async ({
  page,
  isMobile,
}) => {
  await page.goto('/budget');
  await expect(page.getByText('Groceries').first()).toBeVisible();
  await page
    .getByRole('button', {
      name: isMobile ? 'All categories' : 'Choose what shows',
    })
    .click();
  await page.getByRole('menuitem', { name: /^Overspent/ }).click();
  await expect(page.getByText('Groceries')).toHaveCount(0);
  await expect(page.getByText('Eating out').first()).toBeVisible();
  const goBack = await reloadForBack(page);
  await expect(page.getByText('Eating out').first()).toBeVisible();
  await expect(page.getByText('Groceries')).toHaveCount(0);
  await goBack();
  await expect(page.getByText('Groceries').first()).toBeVisible();
});

test('a month sums up all of it, also when only a part of the budget shows', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'A phone shows one month.');
  await page.goto('/budget?view=overspent');
  await page.getByRole('radio', { name: '2 months' }).check({ force: true });
  await page
    .getByRole('button', { name: /^To Budget/ })
    .first()
    .click();
  const summary = page.getByRole('dialog', { name: 'December' });
  await expect(summary).toContainText('3,305');
});
