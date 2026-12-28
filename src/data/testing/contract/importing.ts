import { beforeEach, describe, expect, it } from 'vitest';

import type { ImportCandidate, NewRule } from '../../types';

import {
  add,
  find,
  type OpenEmptyBudget,
  setUpBudget,
  type TestBudget,
} from './testBudget';

import { addDays } from '@/lib/dates';

export function describeImporting(open: OpenEmptyBudget): void {
  describe('importing transactions', () => {
    let budget: TestBudget;
    let row: ImportCandidate;
    beforeEach(async () => {
      budget = await setUpBudget(open);
      row = {
        date: budget.today,
        amount: -2500,
        payee_name: 'GREEN BARROW 8970',
        imported_id: 'bank-1',
      };
    });

    it('adds what is new, and nothing the second time', async () => {
      const { source, checking } = budget;
      const first = await source.importTransactions(checking, [row]);
      expect(first.outcomes[0]?.status).toBe('new');
      const second = await source.importTransactions(checking, [row]);
      expect(second).toMatchObject({ added: [], updated: [] });
      expect(second.outcomes[0]?.status).toBe('unchanged');
    });

    it('matches within a week, the same payee before the nearer date', async () => {
      const { source, today, checking, food } = budget;
      const near = await add(source, checking, {
        date: today,
        amount: -2500,
        payee_name: 'Somebody else',
      });
      const samePayee = await add(source, checking, {
        date: addDays(today, -5),
        amount: -2500,
        payee_name: 'Green Barrow 8970',
        category: food,
      });
      const result = await source.importTransactions(checking, [row]);
      expect(result.updated).toEqual([samePayee]);
      expect(await find(source, samePayee)).toMatchObject({
        imported_id: 'bank-1',
        category: food,
        date: addDays(today, -5),
      });
      expect((await find(source, near)).imported_id).toBeNull();
    });

    it('does not match what is more than a week away', async () => {
      const { source, today, checking } = budget;
      await add(source, checking, { date: addDays(today, -8), amount: -2500 });
      const { outcomes } = await source.importTransactions(checking, [row]);
      expect(outcomes[0]?.status).toBe('new');
    });

    it('changes nothing in a dry run or in what is reconciled', async () => {
      const { source, checking } = budget;
      await source.importTransactions(checking, [row], { dryRun: true });
      expect(await source.getTransactions(checking)).toEqual([]);

      const [id = ''] = (await source.importTransactions(checking, [row]))
        .added;
      await source.updateTransaction(id, { reconciled: true });
      const { outcomes } = await source.importTransactions(checking, [
        { ...row, notes: 'New note' },
      ]);
      expect(outcomes[0]?.status).toBe('locked');
    });

    it('says what each row becomes, also in a dry run', async () => {
      const { source, today, checking, food } = budget;
      await source.createRule({
        stage: null,
        conditionsOp: 'and',
        conditions: [
          { field: 'imported_payee', op: 'contains', value: 'barrow' },
        ],
        actions: [{ op: 'set', field: 'category', value: food }],
      });
      const existing = await add(source, checking, {
        date: today,
        amount: -900,
        notes: 'By hand',
      });
      const rows = [
        row,
        { date: today, amount: -900, payee_name: 'KIOSK', notes: 'Bank' },
        { ...row, amount: -100, imported_id: 'bank-2' },
      ];
      const barrow = {
        date: today,
        payee: null,
        payee_name: 'Green Barrow 8970',
        category: food,
        notes: null,
        cleared: true,
      };
      const expected = [
        { status: 'new', transaction: { ...barrow, amount: -2500 } },
        {
          status: 'updates',
          existing: { id: existing },
          changes: { payee: null, payee_name: 'Kiosk' },
        },
        { status: 'new', transaction: { ...barrow, amount: -100 } },
      ];
      const preview = await source.importTransactions(checking, rows, {
        dryRun: true,
      });
      expect(preview.outcomes).toMatchObject(expected);
      expect(preview.outcomes[1]).not.toHaveProperty('changes.notes');

      const { added, outcomes } = await source.importTransactions(
        checking,
        rows,
      );
      expect(outcomes).toMatchObject(expected);
      const amounts = await Promise.all(
        added.map(async id => (await find(source, id)).amount),
      );
      expect(amounts).toEqual([-2500, -100]);
    });

    it('makes only the payees that its transactions use', async () => {
      const { source, today, checking } = budget;
      const known = await source.createPayee({ name: 'Bakery' });
      await add(source, checking, { date: today, amount: -300, payee: known });
      const barrow: NewRule = {
        stage: null,
        conditionsOp: 'and',
        conditions: [
          { field: 'imported_payee', op: 'contains', value: 'barrow' },
        ],
        actions: [40, 60].map((value, index) => ({
          op: 'set-split-amount',
          value,
          options: { splitIndex: index + 1, method: 'fixed-percent' },
        })),
      };
      await source.createRule(barrow);
      await source.createRule({
        ...barrow,
        stage: 'post',
        actions: [{ op: 'set', field: 'payee_name', value: 'Barrow' }],
      });
      const before = await source.getPayees();
      const { added, updated } = await source.importTransactions(checking, [
        row,
        { date: today, amount: -300, payee_name: 'Bakery 881' },
        {
          date: today,
          amount: -900,
          payee_name: 'Skipped shop',
          skipTransaction: true,
        },
      ]);
      expect([added.length, updated.length]).toEqual([1, 1]);
      const earlier = new Set(before.map(({ id }) => id));
      const made = (await source.getPayees()).filter(
        ({ id }) => !earlier.has(id),
      );
      const idOf = (name: string) =>
        made.find(payee => payee.name === name)?.id;
      expect(made).toHaveLength(2);
      const split = await find(source, added[0] ?? '');
      expect(split.payee).toBe(idOf('Barrow'));
      expect(split.subtransactions.map(({ payee }) => payee)).toEqual([
        idOf('Green Barrow 8970'),
        idOf('Green Barrow 8970'),
      ]);
    });

    it('gives a transaction the category that was picked for it', async () => {
      const { source, checking, food, rent } = budget;
      await source.createRule({
        stage: null,
        conditionsOp: 'and',
        conditions: [{ field: 'amount', op: 'lt', value: 0 }],
        actions: [{ op: 'set', field: 'category', value: food }],
      });
      const { added } = await source.importTransactions(checking, [
        { ...row, pickedCategory: rent },
        { ...row, imported_id: 'bank-2' },
      ]);
      const categories = await Promise.all(
        added.map(async id => (await find(source, id)).category),
      );
      expect(categories).toEqual([rent, food]);
    });

    it('can make the account as well, as one step', async () => {
      const { source } = budget;
      const before = await source.getAccounts();
      const { accountId, added } = await source.createAccountWithTransactions(
        { name: 'Joint' },
        [row],
      );
      expect((await source.getAccounts()).at(-1)?.name).toBe('Joint');
      const [transaction] = await source.getTransactions(accountId);
      expect(transaction?.id).toBe(added[0]);
      await source.undo();
      expect(await source.getAccounts()).toEqual(before);
    });

    it('brings back what was deleted only when asked', async () => {
      const { source, checking } = budget;
      const [id = ''] = (await source.importTransactions(checking, [row]))
        .added;
      await source.deleteTransaction(id);
      const kept = await source.importTransactions(checking, [row], {
        reimportDeleted: false,
      });
      expect(kept.outcomes).toEqual([{ status: 'deleted' }]);
      const back = await source.importTransactions(checking, [row], {
        reimportDeleted: true,
      });
      expect(back.added).toHaveLength(1);
    });
  });
}
