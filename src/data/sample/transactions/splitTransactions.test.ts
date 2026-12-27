import { beforeEach, describe, expect, it } from 'vitest';

import {
  add,
  find,
  setUpBudget,
  type TestBudget,
  transferPayee,
} from '../../testing/contract/testBudget';

import { openEmptySample } from './openEmptySample';

describe('splits that are made of transactions, and taken apart', () => {
  let budget: TestBudget;
  let fromBank: string;
  let transfer: string;
  let otherHalf: string;

  beforeEach(async () => {
    budget = await setUpBudget(openEmptySample);
    const { source, today, checking, savings, food } = budget;
    const imported = await source.importTransactions(checking, [
      { date: today, amount: -1000, imported_id: 'bank-1', category: food },
    ]);
    fromBank = imported.added[0] ?? '';
    transfer = await add(source, checking, {
      date: today,
      amount: -2000,
      payee: await transferPayee(source, savings),
    });
    otherHalf = (await find(source, transfer)).transfer_id ?? '';
    await source.updateTransaction(otherHalf, {
      cleared: true,
      reconciled: true,
    });
  });

  it('keep every transaction and its other half', async () => {
    const { source, checking } = budget;
    const half = await find(source, otherHalf);

    const whole = await source.makeSplitTransaction([fromBank, transfer]);
    const split = await find(source, whole);
    expect(split).toMatchObject({ amount: -3000, cleared: true, error: null });
    expect(split.subtransactions).toMatchObject([
      { id: fromBank, imported_id: 'bank-1' },
      { id: transfer, transfer_id: otherHalf },
    ]);
    expect(await find(source, otherHalf)).toEqual(half);

    expect(await source.unsplitTransactions([whole])).toEqual([
      fromBank,
      transfer,
    ]);
    const apart = await source.getTransactions(checking);
    expect(apart).toMatchObject([
      { id: fromBank, imported_id: 'bank-1', is_child: false, parent_id: null },
      { id: transfer, transfer_id: otherHalf, is_child: false },
    ]);
    expect(await find(source, otherHalf)).toEqual(half);
  });

  it('is not imported again after a split from the bank is taken apart', async () => {
    const { source, today, checking, food, rent } = budget;
    await source.updateTransaction(fromBank, {
      subtransactions: [
        { amount: -400, category: food },
        { amount: -600, category: rent },
      ],
    });
    const ids = await source.unsplitTransactions([fromBank]);
    expect(ids).toHaveLength(2);
    const { added } = await source.importTransactions(checking, [
      { date: today, amount: -1000, imported_id: 'bank-1' },
    ]);
    expect(added).toEqual([]);
  });

  it('refuses what cannot be joined or taken apart', async () => {
    const { source } = budget;
    await expect(
      source.makeSplitTransaction([fromBank, otherHalf]),
    ).rejects.toMatchObject({ code: 'invalid-value' });
    await expect(source.unsplitTransactions([fromBank])).rejects.toMatchObject({
      code: 'invalid-value',
    });
  });
});
