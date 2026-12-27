import { beforeEach, describe, expect, it } from 'vitest';

import {
  add,
  envelopeMonth,
  find,
  type OpenEmptyBudget,
  setUpBudget,
  type TestBudget,
  transferPayee,
} from './testBudget';

import { addDays } from '@/lib/dates';

export function describeTransactions(open: OpenEmptyBudget): void {
  describe('transactions', () => {
    let budget: TestBudget;
    beforeEach(async () => {
      budget = await setUpBudget(open);
    });

    it('come newest first and only from the days asked for', async () => {
      const { source, today, checking } = budget;
      const dates = [0, -3, -1].map(days => addDays(today, days));
      await source.addTransactions(
        checking,
        dates.map(date => ({ date, amount: -100 })),
      );
      const read = await source.getTransactions(checking, addDays(today, -1));
      expect(read.map(({ date }) => date)).toEqual([today, addDays(today, -1)]);
    });

    it('keep the parts of a split and say what is missing', async () => {
      const { source, today, checking, food, rent } = budget;
      const id = await add(source, checking, {
        date: today,
        amount: -10000,
        subtransactions: [
          { amount: -6000, category: food },
          { amount: -3000, category: rent },
        ],
      });
      const split = await find(source, id);
      expect(split).toMatchObject({ is_parent: true, category: null });
      expect(split.error).toMatchObject({ difference: -1000 });
      const [first, second] = split.subtransactions;
      await source.updateTransaction(id, {
        subtransactions: [
          { id: first?.id, amount: -6000, category: food },
          { id: second?.id, amount: -4000, category: rent },
        ],
      });
      expect((await find(source, id)).error).toBeNull();
      expect(await source.getAccountBalance(checking)).toBe(-10000);
      await source.updateTransaction(id, { subtransactions: [] });
      expect(await find(source, id)).toMatchObject({
        is_parent: false,
        subtransactions: [],
      });
    });

    it('keep both halves of a transfer the same', async () => {
      const { source, today, checking, savings, food } = budget;
      const id = await add(source, checking, {
        date: today,
        amount: -5000,
        payee: await transferPayee(source, savings),
        category: food,
      });
      const half = await find(source, id);
      expect(half.category).toBeNull();
      expect(await source.getAccountBalance(savings)).toBe(5000);
      const otherId = half.transfer_id ?? '';
      await source.updateTransaction(otherId, { amount: 6000 });
      expect((await find(source, id)).amount).toBe(-6000);
      await source.deleteTransaction(otherId);
      expect(await source.getTransactions()).toEqual([]);
    });

    it('keep the category of a transfer off budget, whichever half is edited', async () => {
      const { source, today, month, checking, mortgage, rent } = budget;
      const id = await add(source, checking, {
        date: today,
        amount: -90000,
        payee: await transferPayee(source, mortgage),
        category: rent,
      });
      const { transfer_id: otherId } = await find(source, id);
      await source.updateTransaction(otherId ?? '', {
        amount: 95000,
        notes: 'December',
      });
      expect(await find(source, id)).toMatchObject({
        amount: -95000,
        category: rent,
        notes: 'December',
      });
      expect((await envelopeMonth(source, month)).totalSpent).toBe(-95000);
    });

    it('let a part of a split be a transfer, but not the whole of it', async () => {
      const { source, today, checking, savings, food } = budget;
      const payee = await transferPayee(source, savings);
      const id = await add(source, checking, {
        date: today,
        amount: -8000,
        payee,
        subtransactions: [
          { amount: -3000, category: food, payee: null },
          { amount: -5000, payee },
        ],
      });
      expect(await find(source, id)).toMatchObject({
        payee: null,
        transfer_id: null,
      });
      expect(await source.getAccountBalance(savings)).toBe(5000);
      expect(await source.getAccountBalance(checking)).toBe(-8000);
    });

    it('link two that were entered apart, and merge duplicates', async () => {
      const { source, today, checking, savings } = budget;
      const out = await add(source, checking, { date: today, amount: -700 });
      const into = await add(source, savings, { date: today, amount: 700 });
      await source.linkAsTransfer([out, into]);
      expect((await find(source, out)).transfer_id).toBe(into);

      const byHand = await add(source, checking, {
        date: today,
        amount: -1200,
        notes: 'By hand',
      });
      const [imported = ''] = (
        await source.importTransactions(checking, [
          {
            date: today,
            amount: -1200,
            imported_id: 'bank-1',
            forceAddTransaction: true,
          },
        ])
      ).added;
      await source.mergeTransactions([byHand, imported]);
      const left = (await source.getTransactions(checking)).filter(
        ({ amount }) => amount === -1200,
      );
      expect(left).toHaveLength(1);
      expect(left[0]).toMatchObject({
        notes: 'By hand',
        imported_id: 'bank-1',
      });
    });

    it('create payees by name, once', async () => {
      const { source, today, checking } = budget;
      await source.addTransactions(checking, [
        { date: today, amount: -100, payee_name: 'Corner shop' },
        { date: today, amount: -200, payee_name: 'corner shop' },
      ]);
      const payees = await source.getPayees();
      expect(
        payees.filter(({ name }) => name.toLowerCase() === 'corner shop'),
      ).toHaveLength(1);
    });
  });
}
