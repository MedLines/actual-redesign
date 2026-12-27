import type { RepairedTransactions } from '../../types';
import type { BudgetDocument, StoredTransaction } from '../document';
import { joinSplits, offBudgetIds } from '../lookups';

type Repair = { document: BudgetDocument; repaired: RepairedTransactions };

/**
 * Puts right what a split or a transfer can never be. A split whose parts do
 * not add up is only reported, as nobody but its owner knows which is wrong.
 * Follows fixSplitTransactions in Actual's
 * packages/loot-core/src/server/tools/app.ts.
 */
export function repairTransactions(document: BudgetDocument): Repair {
  const byId = new Map(document.transactions.map(item => [item.id, item]));
  const offBudget = offBudgetIds(document.accounts);
  const splits = new Set<string>();
  const transfers = new Set<string>();

  const repairPart = (part: StoredTransaction): StoredTransaction[] => {
    const parent = byId.get(part.parent_id ?? '');
    if (!parent) {
      splits.add(part.parent_id ?? part.id);
      return [];
    }
    const payee = part.payee ?? parent.payee;
    const { cleared } = parent;
    if (payee === part.payee && cleared === part.cleared) return [part];
    splits.add(parent.id);
    return [{ ...part, payee, cleared }];
  };

  const repairCategory = (item: StoredTransaction): StoredTransaction => {
    if (item.category === null) return item;
    if (item.is_parent) {
      splits.add(item.id);
      return { ...item, category: null };
    }
    const otherHalf = byId.get(item.transfer_id ?? '');
    const staysInside =
      otherHalf &&
      offBudget.has(item.account) === offBudget.has(otherHalf.account);
    if (!staysInside) return item;
    transfers.add(item.id);
    return { ...item, category: null };
  };

  const transactions = document.transactions
    .flatMap(item => (item.is_child ? repairPart(item) : [item]))
    .map(repairCategory);
  return {
    document:
      splits.size + transfers.size > 0
        ? { ...document, transactions }
        : document,
    repaired: {
      splits: splits.size,
      transfers: transfers.size,
      unbalanced: joinSplits(transactions)
        .filter(({ error }) => error !== null)
        .map(({ id }) => id),
    },
  };
}
