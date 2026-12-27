import { describe, expect, it } from 'vitest';

import {
  leftToSplit,
  newDraft,
  newPart,
  spreadRest,
  toNewTransaction,
} from './transactionDraft';

const split = (amount: number, parts: (number | null)[]) =>
  newDraft({
    accountId: 'checking',
    date: '2026-12-26',
    amount,
    parts: parts.map(part => newPart({ amount: part })),
  });

describe('a split transaction', () => {
  it('shares what is left over the open parts, to the cent', () => {
    const draft = spreadRest(split(1000, [300, null, null, null]));
    expect(draft.parts.map(({ amount }) => amount)).toEqual([
      300, 234, 233, 233,
    ]);
    expect(leftToSplit(draft)).toBe(0);
  });

  it('shares over every part when none is open', () => {
    const draft = spreadRest(split(1000, [300, 300]));
    expect(draft.parts.map(({ amount }) => amount)).toEqual([500, 500]);
  });

  it('gives the parts the direction of the whole', () => {
    const { amount, subtransactions } = toNewTransaction(
      split(1000, [600, 400]),
    );
    expect(amount).toBe(-1000);
    expect(subtransactions?.map(part => part.amount)).toEqual([-600, -400]);
  });
});
