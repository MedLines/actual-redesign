import { beforeEach, describe, expect, it } from 'vitest';

import {
  add,
  find,
  setUpBudget,
  type TestBudget,
  transferPayee,
} from '../../testing/contract/testBudget';
import type { RuleAction } from '../../types';

import { openEmptySample } from './openEmptySample';

describe('running the rules on transactions that exist', () => {
  let budget: TestBudget;
  let id: string;

  /** A rule for the one transaction of these tests. */
  const addRule = (...actions: RuleAction[]) =>
    budget.source.createRule({
      stage: null,
      conditionsOp: 'and',
      conditions: [{ field: 'notes', op: 'contains', value: 'shop' }],
      actions,
    });

  beforeEach(async () => {
    budget = await setUpBudget(openEmptySample);
    const { source, today, checking } = budget;
    id = await add(source, checking, {
      date: today,
      amount: -3000,
      notes: 'shop',
      payee_name: 'Bank spelling',
    });
  });

  it('gives a payee that a rule names, and makes it', async () => {
    const { source } = budget;
    await addRule({ op: 'set', field: 'payee_name', value: 'Brand new' });
    expect(await source.applyRules([id])).toEqual([id]);
    const { payee } = await find(source, id);
    const payees = await source.getPayees();
    expect(payees.find(({ name }) => name === 'Brand new')?.id).toBe(payee);
  });

  it('moves it, links its schedule and splits it, as one step to undo', async () => {
    const { source, today, savings, food, rent } = budget;
    const schedule = await source.createSchedule({
      date: today,
      amount: -99,
      account: savings,
    });
    await addRule(
      { op: 'set', field: 'account', value: savings },
      { op: 'link-schedule', value: schedule },
      ...[food, rent].flatMap((category, index): RuleAction[] => [
        {
          op: 'set',
          field: 'category',
          value: category,
          options: { splitIndex: index + 1 },
        },
        {
          op: 'set-split-amount',
          value: null,
          options: { splitIndex: index + 1, method: 'remainder' },
        },
      ]),
    );
    await source.applyRules([id]);
    const split = await find(source, id);
    expect(split).toMatchObject({ account: savings, schedule, error: null });
    expect(split.subtransactions).toMatchObject([
      { account: savings, amount: -1500, category: food },
      { account: savings, amount: -1500, category: rent },
    ]);

    expect(await source.applyRules([id])).toEqual([]);
    expect(await find(source, id)).toEqual(split);

    await source.undo();
    expect(await find(source, id)).toMatchObject({
      is_parent: false,
      schedule: null,
    });
  });

  it('keeps the other half of a part that is a transfer', async () => {
    const { source, checking, savings, food } = budget;
    const payee = await transferPayee(source, savings);
    await source.updateTransaction(id, {
      subtransactions: [
        { amount: -1000, category: food },
        { amount: -2000, payee },
      ],
    });
    const before = await find(source, id);
    const otherId = before.subtransactions[1]?.transfer_id ?? '';
    await source.updateTransaction(otherId, { reconciled: true });
    await addRule(
      {
        op: 'set-split-amount',
        value: -500,
        options: { splitIndex: 1, method: 'fixed-amount' },
      },
      {
        op: 'set-split-amount',
        value: null,
        options: { splitIndex: 2, method: 'remainder' },
      },
      {
        op: 'set',
        field: 'payee',
        value: payee,
        options: { splitIndex: 2 },
      },
    );
    await source.applyRules([id]);
    const after = await find(source, id);
    expect(after.subtransactions.map(part => part.id)).toEqual(
      before.subtransactions.map(part => part.id),
    );
    expect(await find(source, otherId)).toMatchObject({
      amount: 2500,
      reconciled: true,
    });
    expect(await source.getAccountBalance(checking)).toBe(-3000);
  });

  it('deletes what a rule deletes', async () => {
    const { source } = budget;
    await addRule({ op: 'delete-transaction' });
    expect(await source.applyRules([id])).toEqual([id]);
    expect(await source.getTransactions()).toEqual([]);
  });

  it('changes nothing, and leaves no step to undo, without a rule that fits', async () => {
    const { source } = budget;
    const before = await find(source, id);
    await source.updateTransaction(id, { notes: 'other' });
    await addRule({ op: 'set', field: 'notes', value: 'x' });
    expect(await source.applyRules([id])).toEqual([]);
    await source.undo();
    await source.undo();
    expect(await find(source, id)).toEqual(before);
  });
});
