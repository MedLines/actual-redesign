import { expect, test, type Locator, type Page } from '@playwright/test';

test.skip(
  ({ isMobile, browserName }) => !isMobile || browserName !== 'chromium',
  'Only here can a test move a finger over a phone',
);

type Way = { x?: number; y?: number };

/** Puts a finger down in the middle of something, or `from` its left end, and moves it. */
async function drag(
  page: Page,
  target: Locator,
  { x = 0, y = 0 }: Way,
): Promise<void> {
  // A sheet may still be on its way up.
  await expect(
    page.locator('[data-moves="dialog"][data-entering]'),
  ).toHaveCount(0);
  const box = await target.boundingBox();
  if (!box) throw new Error('There is nothing to drag');
  const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const session = await page.context().newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove', share: number) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: [{ x: start.x + x * share, y: start.y + y * share }],
    });
  await send('touchStart', 0);
  for (let step = 1; step <= 8; step++) await send('touchMove', step / 8);
  // A finger that rests throws nothing, so only the distance counts.
  await page.waitForTimeout(150);
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  });
}

const category = (page: Page, name: string) =>
  page.getByRole('main').getByRole('button', { name }).first();

test('a row opens from its far end too, and Back returns to the same place', async ({
  page,
}) => {
  await page.goto('/more');
  const row = page.getByRole('main').getByRole('listitem').nth(1);
  const box = await row.boundingBox();
  await page.touchscreen.tap(
    (box?.x ?? 0) + (box?.width ?? 0) - 6,
    (box?.y ?? 0) + (box?.height ?? 0) / 2,
  );
  await expect(page).toHaveURL(/\/payees$/);
  await page.getByRole('link', { name: 'Back', exact: true }).tap();
  await expect(page).toHaveURL(/\/more$/);
  // Nothing of the page that slid away is left.
  await expect(page.locator('body > [inert]')).toHaveCount(0);
  await expect(page.locator('main')).toHaveCount(1);
});

test('a sheet follows a finger down, returns from a short pull and closes from a long one', async ({
  page,
}) => {
  await page.goto('/budget');
  await category(page, 'Groceries').tap();
  const sheet = page.getByRole('dialog');
  const title = sheet.getByRole('heading', { name: 'Groceries' });
  await expect(title).toBeVisible();
  await page.waitForTimeout(500);
  const before = await title.boundingBox();

  await drag(page, title, { y: 80 });
  await page.waitForTimeout(500);
  expect(await title.boundingBox()).toEqual(before);

  await drag(page, title, { y: 420 });
  await expect(sheet).toBeHidden();
});

test('what was typed is saved when a finger pulls the sheet down', async ({
  page,
}) => {
  await page.goto('/budget');
  await category(page, 'Groceries').tap();
  const sheet = page.getByRole('dialog');
  await sheet.getByRole('textbox').first().fill('600');
  await drag(page, sheet.getByRole('heading', { name: 'Groceries' }), {
    y: 420,
  });
  await expect(sheet).toBeHidden();
  await expect(category(page, 'Groceries')).toContainText('$600');
});

test('a flick in a form that was filled in keeps it open', async ({ page }) => {
  await page.goto('/accounts/checking?dialog=note&item=account-checking');
  const sheet = page.getByRole('dialog');
  const note = sheet.getByRole('textbox').first();
  await note.fill('Ask for a new card');
  await drag(page, note, { y: 420 });
  await page.waitForTimeout(500);
  await expect(note).toHaveValue('Ask for a new card');
});

test('a tab opens its page without the sheet that was left', async ({
  page,
}) => {
  await page.goto('/budget');
  await page.getByRole('main').getByText('Spent in December').tap();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Everything' })
    .tap();
  await expect(page).toHaveURL(/\/accounts\/all/);
  await page.getByRole('link', { name: 'Budget', exact: true }).tap();
  await expect(page).toHaveURL(/\/budget$/);
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('two quick presses on Back go one page back', async ({ page }) => {
  await page.goto('/accounts');
  await page.goto('/more');
  await page.getByRole('link', { name: 'Payees' }).tap();
  const back = page.getByRole('link', { name: 'Back', exact: true });
  await expect(back).toBeVisible();
  await back.evaluate((link: HTMLElement) => {
    link.click();
    link.click();
  });
  await page.waitForTimeout(500);
  await expect(page).toHaveURL(/\/more$/);
});

test('the title of a sheet stays while the rest scrolls', async ({ page }) => {
  await page.goto('/budget');
  await category(page, 'Groceries').tap();
  const sheet = page.getByRole('dialog');
  const close = sheet.getByRole('button', { name: 'Close' });
  await page.waitForTimeout(500);
  const before = await close.boundingBox();
  const content = sheet.getByText('Spent', { exact: true });
  const from = (await content.boundingBox())?.y ?? 0;
  await drag(page, content, { y: -260 });
  await expect
    .poll(async () => (await content.boundingBox())?.y)
    .toBeLessThan(from - 100);
  expect(await close.boundingBox()).toEqual(before);

  // A finger that goes down now scrolls back and leaves the sheet open.
  await drag(page, sheet.getByRole('textbox').last(), { y: 200 });
  await expect(close).toBeVisible();
});

test('a message is pushed aside, and the sheet under it stays', async ({
  page,
}) => {
  await page.goto('/budget');
  await category(page, 'Groceries').tap();
  const sheet = page.getByRole('dialog');
  await sheet.getByRole('button', { name: 'More', exact: true }).tap();
  const message = page.getByText(/^Groceries now has/);
  await expect(message).toBeVisible();
  await page.waitForTimeout(400);
  await drag(page, message, { x: 160 });
  await expect(message).toBeHidden();
  await expect(sheet).toBeVisible();
});

test('a finger puts the categories in another order', async ({ page }) => {
  await page.goto('/budget');
  await category(page, 'Food').tap();
  await page.getByRole('button', { name: 'Reorder categories' }).tap();
  const rows = page.getByRole('dialog').getByRole('row');
  await expect(rows.first()).toContainText('Groceries');
  await page.waitForTimeout(500);
  await drag(page, page.getByRole('button', { name: 'Move Groceries' }), {
    y: 100,
  });
  await expect(rows).toContainText([
    'Eating out',
    'Coffee',
    'Groceries',
    'Lunch at work',
  ]);
  await expect(page.getByText(/^Groceries moved/)).toBeVisible();
});

test('the tab of the open page goes to its top', async ({ page }) => {
  await page.goto('/budget');
  await expect(category(page, 'Groceries')).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 600));
  await page
    .getByRole('navigation', { name: 'Pages' })
    .getByRole('link', { name: 'Budget' })
    .tap();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});
