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
  const keepStorage = vi.fn(async () => undefined);
  const source = withActualBudgets(createSampleBudgetSource(), {
    keepStorage,
    storage: createBrowserStorage('actual-budgets'),
    loadEngine,
    today: '2026-12-31',
  });
  return { ...fake, source, loadEngine, keepStorage };
}

describe('withActualBudgets', () => {
  beforeEach(() => window.localStorage.clear());

  it('leaves the sample alone and does not start the engine', async () => {
    const { source, loadEngine } = openSource();
    const sample = createSampleBudgetSource();
    expect(await source.getAccounts()).toEqual(await sample.getAccounts());
    expect(source.today()).toBe(sample.today());
    expect(source.isFromActual()).toBe(false);
    expect(source.hasBanks()).toBe(true);
    expect(source.resetSample).toBeDefined();
    expect(loadEngine).not.toHaveBeenCalled();
  });

  it('asks the browser to keep what a person brings or makes', async () => {
    const { source, keepStorage } = openSource();
    await source.loadBudget('trial');
    expect(keepStorage).not.toHaveBeenCalled();
    await source.createBudget({ name: 'Ours' });
    expect(keepStorage).toHaveBeenCalledTimes(1);
    await source.importBudget(exported, asActual);
    expect(keepStorage).toHaveBeenCalledTimes(2);
  });

  it('opens an exported budget on the real day', async () => {
    const { source } = openSource();
    const imported = await source.importBudget(exported, asActual);
    expect(imported).toMatchObject({
      name: 'Olive Street',
      counts: { accounts: 1, transactions: 1, categories: 1 },
      leftOut: [{ what: 'bankLinks', reason: 'not-supported', count: 1 }],
    });
    expect(source.isFromActual()).toBe(true);
    expect(source.hasBanks()).toBe(false);
    expect(source.today()).toBe('2026-12-31');
    expect(await source.getCurrentBudget()).toMatchObject({
      name: 'Olive Street',
      state: 'from-actual',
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

  it('gives a change to Actual, and leaves it what needs a server', async () => {
    const { source, calls } = openSource();
    await source.importBudget(exported, asActual);
    await source.updateNote('groceries', 'For four');
    await source.setPreference('dateFormat', 'yyyy-MM-dd');
    // The export waits until Actual has them all.
    await source.exportBudget();
    expect(calls).toContain('notes-save-undoable');
    expect(calls).toContain('preferences/save');
    expect(await source.getPreferences()).toMatchObject({
      dateFormat: 'yyyy-MM-dd',
    });

    const refused = { code: 'not-supported' };
    await expect(source.uploadBudget()).rejects.toMatchObject(refused);
    await expect(
      source.setPreference('budgetType', 'tracking'),
    ).rejects.toMatchObject(refused);
  });

  it('asks before the page closes on a change that is not saved', async () => {
    const { source } = openSource();
    await source.importBudget(exported, asActual);
    const asks = () =>
      !window.dispatchEvent(new Event('beforeunload', { cancelable: true }));
    expect(asks()).toBe(false);
    await source.setPreference('dateFormat', 'yyyy-MM-dd');
    expect(asks()).toBe(true);
    await source.exportBudget();
    expect(asks()).toBe(false);
  });

  it('takes a change back that did not go through', async () => {
    const { source, engine } = openSource();
    await source.importBudget(exported, asActual);
    engine.send = (async (name: string) => {
      if (name === 'notes-save-undoable') throw new Error('No room');
    }) as typeof engine.send;
    await source.updateNote('groceries', 'For four');
    expect(await source.getSaveState()).toBe('saved');
    await vi.waitFor(async () =>
      expect(await source.getSaveState()).toBe('taken-back'),
    );
    await source.exportBudget();
    expect(await source.getNote('groceries')).toBeNull();
    expect((await source.getUndoState()).canUndo).toBe(false);

    engine.send = (async () => undefined) as typeof engine.send;
    await source.updateNote('groceries', 'For five');
    await source.exportBudget();
    expect(await source.getSaveState()).toBe('saved');
  });

  it('keeps a copy with changes next to a newer file of it', async () => {
    const { source, names } = openSource();
    await source.importBudget(exported, asActual);
    await source.updateNote('groceries', 'For four');
    await source.exportBudget();
    const newer = await source.importBudget(exported, asActual);
    expect(newer).toMatchObject({
      ...{ name: 'Olive Street 2', hasReplaced: false, hasKept: true },
    });
    expect(names.size).toBe(2);
  });

  it('opens the same budget again after a reload', async () => {
    const first = openSource();
    await first.source.importBudget(exported, asActual);
    const second = openSource(first.names);
    expect(second.source.isFromActual()).toBe(true);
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
    expect(source.isFromActual()).toBe(false);
    expect((await source.getBudgets()).map(file => file.id)).toContain(id);

    await source.loadBudget(id);
    expect(source.isFromActual()).toBe(true);
  });

  it('removes the budget from the browser', async () => {
    const { source, names } = openSource();
    await source.importBudget(exported, asActual);
    const file = await source.getCurrentBudget();
    if (!file) throw new Error('Nothing is open');
    await source.deleteBudget(file, 'device');
    expect(names.size).toBe(0);
    expect(source.isFromActual()).toBe(false);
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
      ({ state }) => state === 'from-actual',
    );
    expect(own).toHaveLength(2);
  });

  it('says again what a budget from Actual is when the next one opens', async () => {
    const { source } = openSource();
    await source.importBudget(exported, asActual);
    await source.setDevicePreferences({ 'ui.fromActualBannerClosed': true });
    await source.importBudget(exportedAs('another'), asActual);
    const preferences = await source.getDevicePreferences();
    expect(preferences['ui.fromActualBannerClosed']).toBe(false);
  });

  it('still answers after an earlier copy made room', async () => {
    const { source } = openSource();
    const first = await source.importBudget(exported, asActual);
    expect(first.hasReplaced).toBe(false);
    const second = await source.importBudget(exported, asActual);
    expect(second.hasReplaced).toBe(true);
    expect(await source.getBudgetMonth('2026-12')).toMatchObject({
      toBudget: 6000,
    });
  });

  it('still answers after another budget is removed', async () => {
    const { source } = openSource();
    const { id } = await source.importBudget(exported, asActual);
    await source.importBudget(exportedAs('another'), asActual);
    const other = (await source.getBudgets()).find(file => file.id === id);
    if (!other) throw new Error('The first one is gone');
    await source.deleteBudget(other, 'device');
    expect(await source.getBudgetMonth('2026-12')).toMatchObject({
      toBudget: 6000,
    });
  });

  it('keeps the test budgets of Actual apart, which share one id', async () => {
    const { source, names } = openSource();
    await source.importBudget(exportedAs('_test-budget'), asActual);
    await source.importBudget(exportedAs('_test-budget'), asActual);
    expect(names.size).toBe(2);
  });

  it('leaves the budget of another tab alone', async () => {
    const own = openSource();
    const other = openSource(own.names);
    await other.source.importBudget(exported, asActual);
    expect(own.source.isFromActual()).toBe(false);
    expect(await own.source.getCurrentBudget()).toMatchObject({ name: 'Home' });

    await own.source.returnToSample?.();
    expect(other.source.isFromActual()).toBe(true);
    expect(await other.source.getAccounts()).toHaveLength(1);
  });

  it('leaves nothing behind when a file cannot be read whole', async () => {
    const { source, engine, names } = openSource();
    engine.getRules = async () => {
      throw new Error('A rule nobody can read');
    };
    await expect(source.importBudget(exported, asActual)).rejects.toThrow();
    expect(names.size).toBe(0);
    expect(source.isFromActual()).toBe(false);
  });

  it('removes what a page that closed while opening left behind', async () => {
    const first = openSource();
    const isReading = new Promise<void>(resolve => {
      first.engine.getRules = () => {
        resolve();
        return new Promise(() => undefined);
      };
    });
    void first.source.importBudget(exported, asActual);
    await isReading;
    expect(first.names.size).toBe(1);

    const { source } = openSource(first.names);
    expect(await source.getCurrentBudget()).toMatchObject({ name: 'Home' });
    await vi.waitFor(() => expect(first.names.size).toBe(0));
  });

  it('renames and copies a sample budget while another one is open', async () => {
    const { source } = openSource();
    const { id } = await source.importBudget(exported, asActual);
    const listener = vi.fn();
    source.subscribe(listener);
    const files = await source.getBudgets();
    const home = files.find(({ name }) => name === 'Home')?.id ?? '';
    await source.renameBudget(home, 'Our house');
    await source.duplicateBudget(home, 'A copy');
    expect(listener).toHaveBeenCalledWith(new Set(['files']));
    const names = (await source.getBudgets()).map(({ name }) => name);
    expect(names).toEqual(expect.arrayContaining(['Our house', 'A copy']));
    await expect(source.renameBudget(id, 'Mine')).rejects.toMatchObject({
      code: 'not-supported',
    });
    expect(source.isFromActual()).toBe(true);
  });

  it('ends on what was chosen last', async () => {
    const { source, engine } = openSource();
    let finish = () => {};
    const isReading = new Promise<void>(started => {
      engine.getRules = () => {
        started();
        return new Promise(resolve => {
          finish = () => resolve([]);
        });
      };
    });
    const importing = source.importBudget(exported, asActual);
    await isReading;
    const creating = source.createBudget({ name: 'Mine' });
    finish();
    await Promise.all([importing, creating]);
    expect(await source.getCurrentBudget()).toMatchObject({ name: 'Mine' });
  });
});
