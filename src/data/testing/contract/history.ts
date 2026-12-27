import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  add,
  type OpenEmptyBudget,
  setUpBudget,
  type TestBudget,
} from './testBudget';

export function describeHistory(open: OpenEmptyBudget): void {
  describe('changes', () => {
    let budget: TestBudget;
    beforeEach(async () => {
      budget = await setUpBudget(open);
    });

    it('can be undone and done again', async () => {
      const { source, today, checking } = budget;
      await add(source, checking, { date: today, amount: -100 });
      await source.undo();
      expect(await source.getAccountBalance(checking)).toBe(0);
      expect((await source.getUndoState()).canRedo).toBe(true);
      await source.redo();
      expect(await source.getAccountBalance(checking)).toBe(-100);
      await source.undo();
      await add(source, checking, { date: today, amount: -200 });
      expect((await source.getUndoState()).canRedo).toBe(false);
    });

    it('made together are one step, or none when one is refused', async () => {
      const { source, month, food, rent } = budget;
      await source.batchBudgetUpdates(async () => {
        await source.setBudgetAmount(month, food, 100);
        await source.setBudgetAmount(month, rent, 200);
      });
      await source.undo();
      const spent = async () =>
        (await source.getBudgetMonth(month)).totalBudgeted;
      expect(await spent()).toBe(0);
      await expect(
        source.batchBudgetUpdates(async () => {
          await source.setBudgetAmount(month, food, 100);
          await source.deleteCategory('missing');
        }),
      ).rejects.toMatchObject({ code: 'not-found' });
      expect(await spent()).toBe(0);
    });

    it('say what kind of data they touched', async () => {
      const { source, today, checking } = budget;
      const listener = vi.fn();
      const stop = source.subscribe(listener);
      await add(source, checking, { date: today, amount: -100 });
      expect(listener).toHaveBeenCalledTimes(1);
      const [changed] = listener.mock.calls[0] ?? [];
      expect(changed).toContain('transactions');
      stop();
      await add(source, checking, { date: today, amount: -100 });
      expect(listener).toHaveBeenCalledTimes(1);
    });
  });
}
