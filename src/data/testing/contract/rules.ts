import { beforeEach, describe, expect, it } from 'vitest';

import {
  add,
  find,
  type OpenEmptyBudget,
  setUpBudget,
  type TestBudget,
} from './testBudget';

export function describeRules(open: OpenEmptyBudget): void {
  describe('rules', () => {
    let budget: TestBudget;
    beforeEach(async () => {
      budget = await setUpBudget(open);
    });

    it('run by stage and from loose to exact, whatever order they were made in', async () => {
      const { source, today, checking, food, rent } = budget;
      const payee = await source.createPayee({ name: 'Bakery' });
      const setCategory = (value: string) =>
        ({ op: 'set', field: 'category', value }) as const;
      const exact = await source.createRule({
        stage: null,
        conditionsOp: 'and',
        conditions: [{ field: 'payee', op: 'is', value: payee }],
        actions: [setCategory(food)],
      });
      const loose = await source.createRule({
        stage: null,
        conditionsOp: 'and',
        conditions: [{ field: 'payee', op: 'contains', value: 'bak' }],
        actions: [setCategory(rent)],
      });
      const last = await source.createRule({
        stage: 'post',
        conditionsOp: 'and',
        conditions: [{ field: 'category', op: 'is', value: food }],
        actions: [{ op: 'append-notes', value: ' seen' }],
      });
      const order = (await source.getRules()).map(({ id }) => id);
      expect(order).toEqual([loose, exact, last]);
      const id = await add(source, checking, {
        date: today,
        amount: -300,
        payee,
        notes: 'Bread',
      });
      expect(await find(source, id)).toMatchObject({
        category: food,
        notes: 'Bread seen',
      });
    });

    it('compare amounts with their sign', async () => {
      const { source, today, checking } = budget;
      const rule = {
        stage: null,
        conditionsOp: 'and',
        conditions: [{ field: 'amount', op: 'lt', value: -1000 }],
        actions: [{ op: 'set', field: 'notes', value: 'Big' }],
      } as const;
      const big = await add(source, checking, { date: today, amount: -2000 });
      await add(source, checking, { date: today, amount: -500 });
      await add(source, checking, { date: today, amount: 2000 });
      const preview = await source.previewRule({
        ...rule,
        conditions: [...rule.conditions],
        actions: [...rule.actions],
      });
      expect(preview).toEqual([
        { transactionId: big, changes: { notes: 'Big' }, deletes: false },
      ]);
    });

    it('say which transactions they match and which of them ran', async () => {
      const { source, today, checking, food } = budget;
      const spent = await add(source, checking, { date: today, amount: -2000 });
      const rule = await source.createRule({
        stage: null,
        conditionsOp: 'and',
        conditions: [{ field: 'amount', op: 'lt', value: -1000 }],
        actions: [{ op: 'set', field: 'category', value: food }],
      });
      const other = await source.createRule({
        stage: null,
        conditionsOp: 'and',
        conditions: [{ field: 'amount', op: 'gt', value: 0 }],
        actions: [{ op: 'set', field: 'notes', value: 'In' }],
      });
      expect(await source.getRuleMatches()).toEqual(
        new Map([
          [rule, [spent]],
          [other, []],
        ]),
      );
      const test = await source.testRules(checking, {
        date: today,
        amount: -5000,
      });
      expect(test).toMatchObject({
        transaction: { category: food },
        ruleIds: [rule],
      });
    });

    it('compare the name of a payee that does not exist yet', async () => {
      const { source, today, checking, food } = budget;
      const rule = await source.createRule({
        stage: null,
        conditionsOp: 'and',
        conditions: [{ field: 'payee', op: 'contains', value: 'Kiosk' }],
        actions: [{ op: 'set', field: 'category', value: food }],
      });
      const before = await source.getPayees();
      const row = { date: today, amount: -100, payee_name: 'KIOSK 9 1970' };
      const test = await source.testRules(checking, row);
      expect(test).toMatchObject({
        transaction: { payee_name: 'KIOSK 9 1970', category: food },
        ruleIds: [rule],
      });
      expect(await source.getPayees()).toEqual(before);

      const other = { ...row, payee_name: 'KIOSK 4 HBF' };
      const { added } = await source.importTransactions(checking, [other]);
      const typed = await add(source, checking, row);
      for (const id of [...added, typed]) {
        expect((await find(source, id)).category).toBe(food);
      }
    });

    it('leave a transaction alone that is added without them', async () => {
      const { source, today, checking, food, rent } = budget;
      const payee = await source.createPayee({ name: 'Corner shop' });
      await source.createRule({
        stage: null,
        conditionsOp: 'and',
        conditions: [{ field: 'payee', op: 'is', value: payee }],
        actions: [{ op: 'set', field: 'category', value: food }],
      });
      const chosen = {
        date: today,
        amount: -100,
        payee_name: 'Corner shop',
        category: rent,
      };
      const [id = ''] = await source.addTransactions(checking, [chosen], {
        runRules: false,
      });
      expect(await find(source, id)).toMatchObject({ payee, category: rent });
      const ruled = await add(source, checking, chosen);
      expect((await find(source, ruled)).category).toBe(food);
    });

    it('find a tag whatever its case', async () => {
      const { source, today, checking } = budget;
      const id = await add(source, checking, {
        date: today,
        amount: -100,
        notes: 'Lunch #Work',
      });
      for (const op of ['hasTags', 'hasAnyTag'] as const) {
        const preview = await source.previewRule({
          stage: null,
          conditionsOp: 'and',
          conditions: [{ field: 'notes', op, value: '#wORK' }],
          actions: [{ op: 'append-notes', value: '!' }],
        });
        expect(preview.map(({ transactionId }) => transactionId)).toEqual([id]);
      }
    });

    it('follow a category to the one that takes its place', async () => {
      const { source, food, rent, salary } = budget;
      const id = await source.createRule({
        stage: null,
        conditionsOp: 'or',
        conditions: [
          { field: 'category', op: 'is', value: food },
          { field: 'category', op: 'notOneOf', value: [food, rent, salary] },
        ],
        actions: [{ op: 'set', field: 'category', value: food }],
      });
      await source.deleteCategory(food, rent);
      const rules = await source.getRules();
      expect(rules.find(rule => rule.id === id)).toMatchObject({
        conditions: [{ value: rent }, { value: [rent, salary] }],
        actions: [{ value: rent }],
      });
    });

    it('of a schedule cannot be deleted', async () => {
      const { source, today, checking } = budget;
      await source.createSchedule({ date: today, account: checking });
      const [rule] = await source.getRules();
      await expect(source.deleteRule(rule?.id ?? '')).rejects.toMatchObject({
        code: 'rule-in-use',
      });
    });
  });
}
