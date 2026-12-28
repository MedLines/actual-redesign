// @vitest-environment node
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { createMemoryStorage } from '../sample/storage';
import type { NewDashboardWidget, NewTransaction } from '../types';

import { createActualBudgetSource } from './createActualBudgetSource';
import type { Engine } from './engine';
import { makeEmptyFile } from './openCheckedBudget';
import { readActualBudget } from './reading/document';
import { startNodeEngine } from './startNodeEngine';

import { fromDate } from '@/lib/dates';

const payment = { date: '2026-12-10', amount: -500 } as NewTransaction;

/** Our steps to undo and those of Actual have to be the same ones. */
describe('Undo in a budget from Actual', () => {
  let engine: Engine;
  let file: Uint8Array;
  let actual: ReturnType<typeof createActualBudgetSource>;
  let source: typeof actual.source;
  let checking: string;

  beforeAll(async () => {
    engine = await startNodeEngine();
    file = await makeEmptyFile(engine);
  });
  beforeEach(async () => {
    actual = createActualBudgetSource({
      today: fromDate(new Date()),
      storage: createMemoryStorage(),
      locks: undefined,
      loadEngine: async () => engine,
    });
    ({ source } = actual);
    await actual.import(file, 'mine.zip');
    checking = await source.createAccount({ name: 'Checking' });
  });

  const saved = async () => (await readActualBudget(engine)).document;
  const canUndo = async () => (await source.getUndoState()).canUndo;

  it('starts again when another budget is deleted', async () => {
    const other = actual.openId ?? '';
    await source.updateNote('food', 'Changed, so it stays');
    await actual.settle();
    await actual.import(file, 'other.zip');
    checking = await source.createAccount({ name: 'Checking' });
    await source.addTransactions(checking, [payment]);
    await actual.remove(other);
    expect(await canUndo()).toBe(false);
    await source.undo();
    await actual.settle();
    expect(await source.getTransactions()).toHaveLength(1);
    expect((await saved()).transactions).toHaveLength(1);
  });

  it('takes filters from a card, and puts them back', async () => {
    const [page] = await source.getDashboardPages();
    const condition = { field: 'account', op: 'is', value: checking };
    const withFilters = (count: number) => ({
      conditions: Array.from({ length: count }, () => condition),
      conditionsOp: 'and',
    });
    const id = await source.addDashboardWidget({
      ...{ type: 'net-worth-card', x: 0, y: 50, width: 4, height: 2 },
      dashboard_page_id: page?.id,
      meta: withFilters(2),
    } as NewDashboardWidget);
    await source.updateNote('food', 'Important');
    const filters = async () => {
      await actual.settle();
      const { dashboardWidgets } = await saved();
      const card = dashboardWidgets.find(widget => widget.id === id);
      expect(await source.getDashboardWidgets()).toContainEqual(card);
      return (card?.meta as ReturnType<typeof withFilters>).conditions.length;
    };
    for (const count of [1, 0]) {
      const meta = withFilters(count);
      await source.updateDashboardWidget({ id, meta } as never);
      expect(await filters()).toBe(count);
    }
    await source.undo();
    expect(await filters()).toBe(1);
    await source.undo();
    expect(await filters()).toBe(2);
    expect((await source.getNote('food'))?.note).toBe('Important');
  });

  it('puts a long list of categories back in order', async () => {
    const group = await source.createCategoryGroup({ name: 'Long' });
    for (let count = 0; count < 25; count++) {
      const name = `Category ${String((count * 7) % 25).padStart(2, '0')}`;
      await source.createCategory({ name, group_id: group });
    }
    const order = async () => {
      await actual.settle();
      const { categories } = await saved();
      type Rows = readonly { name: string; group_id: string }[];
      const names = (rows: Rows) =>
        rows.filter(row => row.group_id === group).map(({ name }) => name);
      expect(names(await source.getCategories())).toEqual(names(categories));
      return names(categories);
    };
    const before = await order();
    await source.sortCategories(group, 'asc');
    expect(await order()).toEqual(before.toSorted());
    await source.sortCategories(group, 'desc');
    expect(await order()).toEqual(before.toSorted().reverse());
    await source.undo();
    await source.undo();
    expect(await order()).toEqual(before);
  });

  it('brings back many payees that were deleted at once', async () => {
    const ids: string[] = [];
    await source.batchBudgetUpdates(async () => {
      for (let count = 0; count < 25; count++) {
        ids.push(await source.createPayee({ name: `Payee ${count}` }));
      }
    });
    const before = await saved();
    await source.batchBudgetUpdates(async () => {
      for (const id of ids) await source.deletePayee(id);
    });
    expect((await saved()).payees).toHaveLength(before.payees.length - 25);
    expect(await canUndo()).toBe(true);
    await source.undo();
    await actual.settle();
    expect((await saved()).payees).toHaveLength(before.payees.length);
    expect(await source.getPayees()).toHaveLength(before.payees.length);
  });

  it('is not offered for more steps than Actual remembers', async () => {
    await source.updateNote('food', 'Before');
    await source.batchBudgetUpdates(async () => {
      for (let count = 0; count < 25; count++) {
        await source.updateNote(`note-${count}`, 'One of many');
      }
    });
    expect(await canUndo()).toBe(false);
    await actual.settle();
    await source.updateNote('food', 'After');
    await source.undo();
    await actual.settle();
    expect((await source.getNote('food'))?.note).toBe('Before');
    expect((await saved()).notes).toMatchObject({ food: 'Before' });
  });

  it('is not needed for a long batch that is refused', async () => {
    const batch = source.batchBudgetUpdates(async () => {
      for (let count = 0; count < 25; count++) {
        await source.addTransactions(checking, [payment]);
      }
      throw new Error('Refused');
    });
    await expect(batch).rejects.toThrow('Refused');
    await actual.settle();
    expect(await source.getTransactions()).toHaveLength(0);
    expect((await saved()).transactions).toHaveLength(0);
  });

  it.each([
    [19, 1],
    [19, 3],
    [10, 8],
  ])(
    'goes back as far as Actual after %i saved changes and %i quick ones',
    async (slow, quick) => {
      for (let count = 1; count <= slow + quick; count++) {
        const added = { ...payment, payee_name: `Shop ${count}` };
        await source.addTransactions(checking, [added as NewTransaction]);
        if (count <= slow) await actual.settle();
      }
      while (await canUndo()) await source.undo();
      await actual.settle();
      const { transactions, payees } = await saved();
      expect(await source.getTransactions()).toHaveLength(transactions.length);
      expect(await source.getPayees()).toHaveLength(payees.length);
    },
  );

  it('counts a change of many steps that is taken back at once', async () => {
    for (let count = 0; count < 19; count++) {
      await source.addTransactions(checking, [payment]);
      await actual.settle();
    }
    await source.batchBudgetUpdates(async () => {
      for (const id of ['a', 'b', 'c', 'd']) await source.updateNote(id, 'Yes');
    });
    while (await canUndo()) await source.undo();
    await actual.settle();
    const { transactions, notes } = await saved();
    expect(notes).toEqual({});
    expect(await source.getTransactions()).toHaveLength(transactions.length);
  });
});
