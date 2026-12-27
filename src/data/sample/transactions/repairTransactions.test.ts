import { describe, expect, it } from 'vitest';

import type { BudgetDocument, StoredTransaction } from '../document';
import { homeBudget } from '../seeds/homeBudget';

import { repairTransactions } from './repairTransactions';

const home = homeBudget();
const nothingWrong = { splits: 0, transfers: 0, unbalanced: [] };

function change(
  isWanted: (transaction: StoredTransaction) => boolean,
  fields: Partial<StoredTransaction>,
): BudgetDocument {
  const wanted = home.transactions.find(isWanted);
  if (!wanted) throw new Error('The home budget has no such transaction');
  return {
    ...home,
    transactions: home.transactions.map(transaction =>
      transaction === wanted ? { ...transaction, ...fields } : transaction,
    ),
  };
}

describe('repairTransactions', () => {
  it('leaves a budget alone that has nothing wrong', () => {
    const { document, repaired } = repairTransactions(home);
    expect(document).toBe(home);
    expect(repaired).toEqual(nothingWrong);
  });

  it('gives a part the state and payee of the whole', () => {
    const broken = change(({ is_child }) => is_child, { payee: null });
    const { document, repaired } = repairTransactions(broken);
    expect(repaired).toEqual({ ...nothingWrong, splits: 1 });
    expect(document.transactions).toEqual(home.transactions);
  });

  it('takes the category off a transfer inside the budget', () => {
    const broken = change(
      ({ transfer_id, account }) =>
        transfer_id !== null && account === 'savings',
      { category: 'groceries' },
    );
    const { document, repaired } = repairTransactions(broken);
    expect(repaired).toEqual({ ...nothingWrong, transfers: 1 });
    expect(document.transactions).toEqual(home.transactions);
  });

  it('only reports a split that does not add up', () => {
    const broken = change(({ is_child }) => is_child, { amount: -1 });
    const { document, repaired } = repairTransactions(broken);
    expect(document).toBe(broken);
    expect(repaired.unbalanced).toHaveLength(1);
  });
});
