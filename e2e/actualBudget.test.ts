import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { expect as baseExpect, type Page, test } from '@playwright/test';

// Each test starts Actual's own code and reads a whole budget, which takes a slow computer more than the usual five seconds.
const expect = baseExpect.configure({ timeout: 20_000 });
test.slow();

/** Made with Actual's own code. The people and amounts in them are invented. */
const budgetFile = (name: 'envelope' | 'tracking') =>
  fileURLToPath(new URL(`./budgets/${name}.zip`, import.meta.url));

async function openBudget(page: Page, name: 'envelope' | 'tracking') {
  await page.goto('/files?dialog=import-budget&item=actual');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('never uploaded');
  await dialog.locator('input[type=file]').setInputFiles(budgetFile(name));
  await dialog.getByText('Open budget').click({ timeout: 30_000 });
  await expect(page.getByText('You are in a copy of')).toBeVisible();
}

/** Until the app no longer asks someone who closes the page to wait. */
async function waitUntilSaved(page: Page) {
  const canLeave = () =>
    window.dispatchEvent(new Event('beforeunload', { cancelable: true }));
  await expect.poll(() => page.evaluate(canLeave)).toBe(true);
}

test('a budget from Actual opens with its own numbers and formats', async ({
  page,
  isMobile,
}) => {
  await openBudget(page, 'envelope');
  await page.goto('/budget?month=2026-10');
  const groceries = page
    .getByRole('row')
    .or(page.getByRole('listitem'))
    .filter({ hasText: 'Groceries' })
    .first();
  // 320 given, 348.96 spent and 8.02 left from September.
  if (isMobile) await expect(groceries).toContainText(/320.*349/s);
  else {
    await expect(groceries.getByRole('textbox')).toHaveValue(/320/);
    await expect(groceries).toContainText('349');
  }
  await expect(groceries).toContainText('−€21');
  await page.goto('/accounts');
  await expect(
    page
      .getByText(/4\.919/)
      .filter({ visible: true })
      .first(),
  ).toBeVisible();
});

test('a tracking budget opens with what it plans to save', async ({ page }) => {
  await openBudget(page, 'tracking');
  await page.goto('/budget?month=2026-10');
  await expect(page.getByText('Groceries').first()).toBeVisible();
  await expect(page.getByText(/2\.765/).first()).toBeVisible();
  // A hidden category counts in neither total of the page.
  await expect(page.getByText(/1\.765/).first()).toBeVisible();
  await expect(page.getByText(/1\.785/)).toHaveCount(0);
});

test('nothing of a budget from Actual leaves the browser', async ({ page }) => {
  const sent: string[] = [];
  const home = new URL(test.info().project.use.baseURL ?? '').origin;
  page.on('request', request => {
    const url = new URL(request.url());
    const isHere = url.origin === home || url.protocol === 'blob:';
    if (!isHere || request.method() !== 'GET') sent.push(request.url());
  });
  await openBudget(page, 'envelope');
  for (const path of ['/accounts', '/reports', '/payees', '/schedules']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
  expect(sent).toEqual([]);
});

test('one press goes back to the sample, and deleting asks first', async ({
  page,
}) => {
  await openBudget(page, 'envelope');
  await page.getByRole('button', { name: 'Back to the sample' }).click();
  await expect(page.getByText('$148.00').first()).toBeVisible();

  await page.goto('/files');
  await page.getByRole('button', { name: 'Options for Olive Street' }).click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toContainText('What you changed here goes with it');
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText('Home').first()).toBeVisible();
  await expect(page.getByText('Olive Street')).toHaveCount(0);
});

test('someone who looks at the sample does not get the code of Actual', async ({
  page,
}) => {
  const scripts = new Set<string>();
  page.on('request', request => {
    if (request.url().endsWith('.js')) scripts.add(request.url());
  });
  await page.goto('/budget');
  await expect(page.getByText('$148.00').first()).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(scripts.size).toBeGreaterThan(0);
  // Measured afterwards: WebKit does not give the body of every response.
  for (const script of scripts) {
    const { length } = await (await page.request.get(script)).body();
    expect(length, script).toBeLessThan(3_000_000);
  }
});

test('another file than a budget changes nothing', async ({ page }) => {
  await page.goto('/files?dialog=import-budget&item=actual');
  await page.locator('input[type=file]').setInputFiles({
    name: 'holiday.zip',
    mimeType: 'application/zip',
    buffer: Buffer.from('This is not a zip'),
  });
  await expect(page.getByText('This file is not valid')).toBeVisible();
  await page.goto('/budget');
  await expect(page.getByText('$148.00').first()).toBeVisible();
});

test('the same file twice stays one budget that still works', async ({
  page,
}) => {
  for (const isAgain of [false, true]) {
    await page.goto('/files?dialog=import-budget&item=actual');
    await page
      .locator('input[type=file]')
      .setInputFiles('e2e/budgets/envelope.zip');
    await expect(page.getByText('Olive Street is open')).toBeVisible();
    await expect(page.getByText('It takes the place of')).toHaveCount(
      isAgain ? 1 : 0,
    );
  }
  await page.getByRole('link', { name: 'Open budget' }).click();
  await expect(page.getByText('You are in a copy of')).toBeVisible();
  await page.goto('/budget?month=2026-12');
  await expect(page.getByText(/8\.305/).first()).toBeVisible();
  await page.goto('/files');
  await expect(page.getByText('Olive Street')).toHaveCount(1);
});

test('two tabs can each have their own budget open', async ({
  page,
  context,
}) => {
  await page.goto('/budget');
  await expect(page.getByText('$148.00').first()).toBeVisible();
  const other = await context.newPage();
  await other.goto('/files?dialog=import-budget&item=actual');
  await other
    .locator('input[type=file]')
    .setInputFiles('e2e/budgets/envelope.zip');
  await expect(other.getByText('Olive Street is open')).toBeVisible();

  await page.getByRole('link', { name: 'Reports' }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByText('You are in a copy of')).toHaveCount(0);
});

test('a change is saved, taken back, and comes along in the export', async ({
  page,
}) => {
  await openBudget(page, 'envelope');
  await page.goto('/budget?dialog=transaction');
  const dialog = page.getByRole('dialog', { name: 'Add transaction' });
  for (const amount of ['8712.34', '9123.45']) {
    await page.goto('/budget?dialog=transaction');
    await dialog.getByLabel('Amount').fill(amount);
    await dialog.getByRole('button', { name: 'Add transaction' }).click();
    await expect(dialog).toBeHidden();
    if (amount === '8712.34') await waitUntilSaved(page);
  }
  await page.getByRole('button', { name: 'Undo' }).click();
  await waitUntilSaved(page);

  await page.goto('/settings?dialog=export-budget');
  const download = page.waitForEvent('download');
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Export data' })
    .click();
  const exported = await (await download).path();

  // The copy with the changes stays, and the export opens next to it.
  await page.goto('/files?dialog=import-budget&item=actual');
  await page.locator('input[type=file]').setInputFiles({
    name: 'export.zip',
    mimeType: 'application/zip',
    buffer: await readFile(exported),
  });
  await expect(page.getByText('Olive Street 2 is open')).toBeVisible();
  await page.goto('/accounts/all');
  await expect(page.getByText(/8\.712,34/).first()).toBeVisible();
  await expect(page.getByText(/9\.123,45/)).toHaveCount(0);
});

test('a change that is saved outlasts a reload in every kind of storage', async ({
  page,
}) => {
  // Private windows of Safari have no such files, and are written later.
  await page.addInitScript(() => {
    const OwnWorker = window.Worker;
    window.Worker = class extends OwnWorker {
      constructor(url: string | URL, options?: WorkerOptions) {
        const code = `
          if (self.FileSystemFileHandle)
            delete FileSystemFileHandle.prototype.createSyncAccessHandle;
          importScripts(${JSON.stringify(String(url))});`;
        const blob = new Blob([code], { type: 'text/javascript' });
        super(URL.createObjectURL(blob), options);
      }
    };
  });
  await openBudget(page, 'envelope');
  await page.goto('/budget?dialog=transaction');
  const dialog = page.getByRole('dialog', { name: 'Add transaction' });
  await dialog.getByLabel('Amount').fill('8712.34');
  await dialog.getByRole('button', { name: 'Add transaction' }).click();
  await expect(dialog).toBeHidden();
  await waitUntilSaved(page);
  await page.goto('/accounts/all');
  await expect(page.getByText(/8\.712,34/).first()).toBeVisible();
});

test('a budget moves to the tab where someone wants it', async ({
  page,
  context,
}) => {
  await openBudget(page, 'envelope');
  const other = await context.newPage();
  await other.goto('/budget');
  await expect(
    other.getByText('This budget is open in another tab'),
  ).toBeVisible();
  await other.getByRole('button', { name: 'Use it here' }).click();
  await expect(other.getByText('You are in a copy of')).toBeVisible();
  await expect(
    page.getByText('This budget moved to another tab'),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Use it here' }).click();
  await expect(page.getByText('You are in a copy of')).toBeVisible();
  await expect(
    other.getByText('This budget moved to another tab'),
  ).toBeVisible();

  // A reload keeps it, also after the other tab went back to the sample.
  await other.getByRole('button', { name: 'Back to the sample' }).click();
  await expect(other.getByText('$148.00').first()).toBeVisible();
  await page.reload();
  await expect(page.getByText('You are in a copy of')).toBeVisible();
  const last = await context.newPage();
  await last.goto('/budget');
  await expect(last.getByText('is open in another tab')).toBeVisible();
  await page.close();
  await last.getByRole('button', { name: 'Use it here' }).click();
  await expect(last.getByText('You are in a copy of')).toBeVisible();
});
