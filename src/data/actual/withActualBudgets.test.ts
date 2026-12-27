import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createSampleBudgetSource } from '../sample';
import { createBrowserStorage } from '../sample/storage';
import { writeZip } from '../zip';

import { createFakeEngine } from './fakeEngine';
import { withActualBudgets } from './withActualBudgets';

const bytes = (text: string) => new TextEncoder().encode(text);
const exportedAs = (id: string) =>
  writeZip([
    { name: 'db.sqlite', bytes: bytes('database') },
    { name: 'metadata.json', bytes: bytes(JSON.stringify({ id })) },
  ]);
const exported = exportedAs('olive-1');
const asActual = { type: 'actual', filename: 'olive.zip' } as const;

function openSource(names?: Map<string, string>) {
  const fake = createFakeEngine(names);
  const loadEngine = vi.fn(async () => fake.engine);
  const source = withActualBudgets(createSampleBudgetSource(), {
    storage: createBrowserStorage('actual-budgets'),
    loadEngine,
    today: '2026-12-31',
  });
  return { ...fake, source, loadEngine };
}

describe('withActualBudgets', () => {
  beforeEach(() => window.localStorage.clear());

  it('leaves the sample alone and does not start the engine', async () => {
    const { source, loadEngine } = openSource();
    const sample = createSampleBudgetSource();
    expect(await source.getAccounts()).toEqual(await sample.getAccounts());
    expect(source.today()).toBe(sample.today());
    expect(source.isReadOnly()).toBe(false);
    expect(source.resetSample).toBeDefined();
    expect(loadEngine).not.toHaveBeenCalled();
  });

  it('opens an exported budget on the real day', async () => {
    const { source } = openSource();
    const imported = await source.importBudget(exported, asActual);
    expect(imported).toMatchObject({
      name: 'Olive Street',
      counts: { accounts: 1, transactions: 1, categories: 1 },
      leftOut: [{ what: 'bankLinks', reason: 'not-supported', count: 1 }],
    });
    expect(source.isReadOnly()).toBe(true);
    expect(source.today()).toBe('2026-12-31');
    expect(await source.getCurrentBudget()).toMatchObject({
      name: 'Olive Street',
      state: 'read-only',
    });
    expect(await source.getPreferences()).toEqual({
      budgetType: 'envelope',
      numberFormat: 'dot-comma',
    });
  });

  it('gives the numbers of Actual, and the parts of a split', async () => {
    const { source } = openSource();
    await source.importBudget(exported, asActual);
    const [account] = await source.getAccounts();
    expect(account).toMatchObject({
      name: 'Everyday',
      account_sync_source: null,
    });
    expect(await source.getAccountBalance('everyday')).toBe(-5000);
    const [whole] = await source.getTransactions('everyday');
    expect(whole?.subtransactions?.map(({ amount }) => amount)).toEqual([
      -3000, -2000,
    ]);
    const month = await source.getBudgetMonth('2026-12');
    expect(month).toMatchObject({ type: 'envelope', toBudget: 6000 });
    expect(month.categoryGroups[0]?.categories[0]).toMatchObject({
      budgeted: 4000,
      spent: -3000,
      balance: 1000,
      carryover: true,
      goal: { amount: 90_000 },
    });
  });

  it('refuses every change but how the budget looks', async () => {
    const { source, calls } = openSource();
    await source.importBudget(exported, asActual);
    const refused = { code: 'read-only' };
    await expect(
      source.setBudgetAmount('2026-12', 'groceries', 1),
    ).rejects.toMatchObject(refused);
    await expect(source.deleteAccount('everyday')).rejects.toMatchObject(
      refused,
    );
    await expect(
      source.setPreference('budgetType', 'tracking'),
    ).rejects.toMatchObject(refused);

    await source.setPreference('dateFormat', 'yyyy-MM-dd');
    expect(calls).toContain('setPreference dateFormat yyyy-MM-dd');
    expect(await source.getPreferences()).toMatchObject({
      dateFormat: 'yyyy-MM-dd',
    });
  });

  it('opens the same budget again after a reload', async () => {
    const first = openSource();
    await first.source.importBudget(exported, asActual);
    const second = openSource(first.names);
    expect(second.source.isReadOnly()).toBe(true);
    expect(await second.source.getAccounts()).toHaveLength(1);
  });

  it('says so when the budget is gone from the browser', async () => {
    const first = openSource();
    await first.source.importBudget(exported, asActual);
    const { source } = openSource();
    await expect(source.getCurrentBudget()).rejects.toThrow('Not here');
    await source.returnToSample?.();
    expect(await source.getCurrentBudget()).toMatchObject({ name: 'Home' });
  });

  it('goes back to the sample and keeps the budget in the list', async () => {
    const { source } = openSource();
    const { id } = await source.importBudget(exported, asActual);
    const listener = vi.fn();
    source.subscribe(listener);
    await source.returnToSample?.();
    expect(listener).toHaveBeenCalled();
    expect(source.isReadOnly()).toBe(false);
    expect((await source.getBudgets()).map(file => file.id)).toContain(id);

    await source.loadBudget(id);
    expect(source.isReadOnly()).toBe(true);
  });

  it('removes the budget from the browser', async () => {
    const { source, names } = openSource();
    await source.importBudget(exported, asActual);
    const file = await source.getCurrentBudget();
    if (!file) throw new Error('Nothing is open');
    await source.deleteBudget(file, 'device');
    expect(names.size).toBe(0);
    expect(source.isReadOnly()).toBe(false);
    expect((await source.getBudgets()).map(({ name }) => name)).not.toContain(
      'Olive Street',
    );
  });

  it('keeps what was open when a file does not open', async () => {
    const { source, engine } = openSource();
    await source.importBudget(exported, asActual);
    engine.importBudget = async () => {
      throw new Error('Damaged');
    };
    await expect(source.importBudget(exported, asActual)).rejects.toThrow(
      'Damaged',
    );
    expect(await source.getCurrentBudget()).toMatchObject({
      name: 'Olive Street',
    });
  });

  it('keeps the theme when the budget changes', async () => {
    const { source } = openSource();
    await source.setDevicePreferences({ theme: 'midnight' });
    await source.importBudget(exported, asActual);
    expect((await source.getDevicePreferences()).theme).toBe('midnight');
  });

  it('puts a newer file of a budget in the place of the older', async () => {
    const { source, names } = openSource();
    await source.importBudget(exported, asActual);
    await source.importBudget(exported, asActual);
    expect(names.size).toBe(1);
    await source.importBudget(exportedAs('another'), asActual);
    const own = (await source.getBudgets()).filter(
      ({ state }) => state === 'read-only',
    );
    expect(own).toHaveLength(2);
  });

  it('says again that a budget is read only when the next one opens', async () => {
    const { source } = openSource();
    await source.importBudget(exported, asActual);
    await source.setDevicePreferences({ 'ui.readOnlyBannerClosed': true });
    await source.importBudget(exportedAs('another'), asActual);
    const preferences = await source.getDevicePreferences();
    expect(preferences['ui.readOnlyBannerClosed']).toBe(false);
  });
});
