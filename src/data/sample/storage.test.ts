import { beforeEach, describe, expect, it } from 'vitest';

import type { BudgetSource } from '../BudgetSource';

import { createBrowserStorage } from './storage';

import { createSampleBudgetSource } from '.';

/** More than half of what a browser keeps for one page. */
const HALF = 3_000_000;

/** What a reload or a second tab gets: the same browser, nothing in memory. */
function openTab(): BudgetSource {
  return createSampleBudgetSource({ storage: createBrowserStorage('test') });
}

/** The browser does this for every tab but the one that wrote. */
function tellTabs(): void {
  for (const key of Object.keys(window.localStorage)) {
    window.dispatchEvent(new StorageEvent('storage', { key }));
  }
}

const groceries = async (source: BudgetSource) =>
  (await source.getBudgetSuggestions('2027-01', 'groceries')).lastMonth;

describe('the storage of the browser', () => {
  beforeEach(() => window.localStorage.clear());

  it('says so when a change does not fit, and keeps it while the page is open', async () => {
    const source = openTab();
    expect(await source.getSaveState()).toBe('saved');
    await source.updateNote('groceries', 'x'.repeat(2 * HALF));
    expect(await source.getSaveState()).toBe('no-room');
    await source.closeBudget();
    await source.loadBudget('open-budget');
    expect((await source.getNote('groceries'))?.note).toHaveLength(2 * HALF);
    await source.updateNote('groceries', 'Shorter');
    expect(await source.getSaveState()).toBe('saved');
    expect((await openTab().getNote('groceries'))?.note).toBe('Shorter');
  });

  it('saves what did not fit as soon as there is room', async () => {
    const source = openTab();
    await source.updateNote('groceries', 'x'.repeat(HALF));
    const other = await source.createBudget({ name: 'Other', localOnly: true });
    await source.updateNote('budget-2026-12', 'y'.repeat(HALF));
    expect(await source.getSaveState()).toBe('no-room');
    await source.deleteBudget(
      { id: 'open-budget', cloudFileId: 'open-budget-on-server' },
      'both',
    );
    expect(await source.getSaveState()).toBe('saved');
    const later = openTab();
    expect((await later.getCurrentBudget())?.id).toBe(other);
    expect((await later.getNote('budget-2026-12'))?.note).toHaveLength(HALF);
  });

  it('never opens a budget empty that it could not keep', async () => {
    const source = openTab();
    await source.updateNote('groceries', 'x'.repeat(HALF));
    const file = await source.exportBudget();
    await source.importBudget(file, { type: 'actual', filename: 'big.zip' });
    expect(await source.getSaveState()).toBe('no-room');

    const later = openTab();
    const refused = { code: 'not-found' };
    await expect(later.getCurrentBudget()).rejects.toMatchObject(refused);
    const files = await later.getBudgets();
    const lost = files.find(({ name }) => name === 'Home 2');
    await expect(later.loadBudget(lost?.id ?? '')).rejects.toMatchObject(
      refused,
    );
    await later.loadBudget('open-budget');
    expect((await later.getNote('groceries'))?.note).toHaveLength(HALF);
  });

  it('shows in one tab what was changed in another', async () => {
    const [first, second] = [openTab(), openTab()];
    await second.setBudgetAmount('2026-12', 'groceries', 1000);
    tellTabs();
    expect(await groceries(first)).toBe(1000);
    await first.setBudgetAmount('2026-12', 'eating-out', 2000);
    tellTabs();
    expect(await groceries(second)).toBe(1000);
    await second.loadBudget('trial');
    tellTabs();
    expect((await first.getCurrentBudget())?.id).toBe('trial');
  });

  it('keeps the steps to undo when another tab changes something else', async () => {
    const [first, second] = [openTab(), openTab()];
    await first.setBudgetAmount('2026-12', 'groceries', 1000);
    await second.setDevicePreferences({ theme: 'dark' });
    window.dispatchEvent(
      new StorageEvent('storage', { key: 'test/v1/device' }),
    );
    expect((await first.getDevicePreferences()).theme).toBe('dark');
    expect((await first.getUndoState()).canUndo).toBe(true);
  });
});
