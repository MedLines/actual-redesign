import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { DataKind } from '../BudgetSource';
import { createSampleBudgetSource } from '../sample';
import { createBrowserStorage } from '../sample/storage';
import type { NewTransaction } from '../types';
import { writeZip } from '../zip';

import type { Engine } from './engine';
import { createFakeEngine } from './fakeEngine';
import { withActualBudgets } from './withActualBudgets';

const bytes = (text: string) => new TextEncoder().encode(text);
const exported = writeZip([
  { name: 'db.sqlite', bytes: bytes('database') },
  { name: 'metadata.json', bytes: bytes(JSON.stringify({ id: 'olive-1' })) },
]);
const asActual = { type: 'actual', filename: 'olive.zip' } as const;
const payment = { date: '2026-12-05', amount: -777 } as NewTransaction;

function openSource(names?: Map<string, string>) {
  const fake = createFakeEngine(names);
  const { engine } = fake;
  const readTable = engine.readTable.bind(engine);
  const source = withActualBudgets(createSampleBudgetSource(), {
    keepStorage: async () => undefined,
    storage: createBrowserStorage('actual-budgets'),
    loadEngine: async () => engine,
    today: '2026-12-31',
  });
  return {
    ...{ ...fake, source },
    /** Has the engine refuse these, or take them when there are none. */
    refuse(...refused: string[]) {
      engine.send = (async (name: string) => {
        await new Promise(resolve => setTimeout(resolve, 5));
        if (refused.includes(name)) throw new Error('No room');
      }) as Engine['send'];
    },
    /** The transactions that come back from here on also have what was added. */
    keepTransactions() {
      const kept: object[] = [];
      engine.send = (async (name: string, args?: { added: object[] }) => {
        if (name === 'notes-save-undoable') throw new Error('No room');
        if (name === 'transactions-batch-update') {
          kept.push(...(args?.added ?? []));
        }
      }) as Engine['send'];
      engine.readTable = (async (name: 'transactions') => {
        const rows = await readTable(name);
        return name === 'transactions' ? [...rows, ...kept] : rows;
      }) as Engine['readTable'];
    },
  };
}

/** What a screen has heard last about whether everything is saved. */
function hearSaveState(source: ReturnType<typeof openSource>['source']) {
  const heard: string[] = [];
  source.subscribe((kinds: ReadonlySet<DataKind>) => {
    if (!kinds.has('history')) return;
    void source.getSaveState().then(state => heard.push(state));
  });
  return heard;
}

describe('A change that is not saved', () => {
  beforeEach(() => window.localStorage.clear());

  it('is not said to be lost anymore once another one is saved', async () => {
    const { source, refuse } = openSource();
    await source.importBudget(exported, asActual);
    const heard = hearSaveState(source);
    refuse('notes-save-undoable');
    await source.updateNote('groceries', 'For four');
    await vi.waitFor(() => expect(heard.at(-1)).toBe('taken-back'));
    refuse();
    await source.updateNote('groceries', 'For five');
    await vi.waitFor(() => expect(heard.at(-1)).toBe('saved'));
  });

  it('has the next change wait until it is taken back', async () => {
    const { source, keepTransactions } = openSource();
    await source.importBudget(exported, asActual);
    keepTransactions();
    await source.updateNote('groceries', 'For four');
    await vi.waitFor(async () =>
      expect(await source.getSaveState()).toBe('taken-back'),
    );
    const [id] = await source.addTransactions('everyday', [payment]);
    await source.exportBudget();
    const ids = (await source.getTransactions()).map(row => row.id);
    expect(ids).toContain(id);
    expect((await source.getUndoState()).canUndo).toBe(true);
  });

  it('goes from the screen when a batch was running', async () => {
    const { source, refuse } = openSource();
    await source.importBudget(exported, asActual);
    refuse('transactions-batch-update');
    const [id] = await source.addTransactions('everyday', [payment]);
    const batch = source.batchBudgetUpdates(async () => {
      await new Promise(resolve => setTimeout(resolve, 60));
      await source.updateNote('groceries', 'For four');
    });
    await expect(batch).rejects.toMatchObject({ code: 'not-saved' });
    const ids = (await source.getTransactions()).map(row => row.id);
    expect(ids).not.toContain(id);
    expect(await source.getNote('groceries')).toBeNull();
  });

  it('stops the export and leaving, once', async () => {
    const { source, refuse } = openSource();
    await source.importBudget(exported, asActual);
    refuse('notes-save-undoable');
    const notSaved = { code: 'not-saved' };
    await source.updateNote('groceries', 'For four');
    await expect(source.exportBudget()).rejects.toMatchObject(notSaved);
    await source.updateNote('groceries', 'For four');
    await expect(source.sync()).rejects.toMatchObject(notSaved);
    await source.updateNote('groceries', 'For four');
    await expect(source.returnToSample?.()).rejects.toMatchObject(notSaved);
    expect(source.isFromActual()).toBe(true);
    await source.updateNote('groceries', 'For four');
    await expect(source.loadBudget('trial')).rejects.toMatchObject(notSaved);
    expect(source.isFromActual()).toBe(true);
    expect(await source.getSaveState()).toBe('taken-back');
    await source.returnToSample?.();
    expect(source.isFromActual()).toBe(false);
  });

  it('asks nothing of the engine for a batch that is refused', async () => {
    const { source, calls } = openSource();
    await source.importBudget(exported, asActual);
    const before = calls.length;
    const batch = source.batchBudgetUpdates(async () => {
      for (let count = 0; count < 25; count++) {
        await source.addTransactions('everyday', [payment]);
      }
      throw new Error('Refused');
    });
    await expect(batch).rejects.toThrow('Refused');
    expect(calls).toHaveLength(before);
    expect(await source.getSaveState()).toBe('saved');
  });
});

describe('A copy with changes', () => {
  beforeEach(() => window.localStorage.clear());

  it('stays when another tab opened the same file before', async () => {
    const first = openSource();
    const { id } = await first.source.importBudget(exported, asActual);
    const second = openSource(first.names);
    const { loadBudget, deleteBudget } = second.engine;
    const unlessOpen =
      (run: (budgetId: string) => Promise<void>) =>
      async (budgetId: string) => {
        if (budgetId === id) throw new Error('budget-in-use');
        await run(budgetId);
      };
    second.engine.loadBudget = unlessOpen(loadBudget);
    second.engine.deleteBudget = unlessOpen(deleteBudget);
    const newer = await second.source.importBudget(exported, asActual);
    expect(newer).toMatchObject({ name: 'Olive Street', hasReplaced: true });
    const listed = async () =>
      (await second.source.getBudgets())
        .filter(({ state }) => state === 'from-actual')
        .map(file => file.name);
    expect(await listed()).toEqual(['Olive Street']);

    await first.source.updateNote('groceries', 'An hour of work');
    await first.source.exportBudget();
    expect(await listed()).toEqual(['Olive Street 2', 'Olive Street']);
    const third = openSource(first.names);
    await third.source.loadBudget(id);
    expect(first.names.has(id)).toBe(true);
  });

  it('goes when the other tab made none', async () => {
    const first = openSource();
    const { id } = await first.source.importBudget(exported, asActual);
    const second = openSource(first.names);
    const { deleteBudget } = second.engine;
    second.engine.deleteBudget = async () => {
      throw new Error('budget-in-use');
    };
    await second.source.importBudget(exported, asActual);
    expect(first.names.has(id)).toBe(true);
    second.engine.deleteBudget = deleteBudget;
    const third = openSource(first.names);
    await third.source.getBudgets();
    await vi.waitFor(() => expect(first.names.has(id)).toBe(false));
    expect(first.names.size).toBe(1);
  });

  it('is not opened when the browser cannot remember it', async () => {
    const { source, names } = openSource();
    const setItem = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });
    try {
      await expect(
        source.importBudget(exported, asActual),
      ).rejects.toMatchObject({ code: 'no-room' });
      expect(names.size).toBe(0);
      expect(source.isFromActual()).toBe(false);
    } finally {
      setItem.mockRestore();
    }
  });

  it('says so when its changes would not outlast a reload', async () => {
    const { source } = openSource();
    await source.importBudget(exported, asActual);
    const setItem = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });
    try {
      await source.updateNote('groceries', 'For four');
      await source.exportBudget();
      expect(await source.getSaveState()).toBe('no-room');
      await expect(source.sync()).rejects.toMatchObject({ code: 'no-room' });
    } finally {
      setItem.mockRestore();
    }
  });

  it('says so while the browser does not keep the change itself', async () => {
    const { source, refuse } = openSource();
    await source.importBudget(exported, asActual);
    refuse('storage-flush');
    await source.updateNote('groceries', 'For four');
    await expect(source.sync()).rejects.toMatchObject({ code: 'no-room' });
    expect(await source.getSaveState()).toBe('no-room');

    refuse();
    await source.updateNote('groceries', 'For five');
    await source.sync();
    expect(await source.getSaveState()).toBe('saved');
  });
});
