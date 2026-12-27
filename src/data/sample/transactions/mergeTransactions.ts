import { BudgetSourceError } from '../../BudgetSourceError';
import type { Transaction } from '../../types';
import type { BudgetDocument, StoredTransaction } from '../document';

type Mergeable = Pick<
  Transaction,
  'account' | 'amount' | 'transfer_id' | 'payee'
>;

/** Why two transactions cannot become one, or `null` when they can. */
function mergeObstacle(a: Mergeable, b: Mergeable): string | null {
  if (a.account !== b.account) return 'They are in different accounts';
  if (a.amount !== b.amount) return 'Their amounts are different';
  if (a.transfer_id && b.transfer_id && a.payee !== b.payee) {
    return 'They are transfers to different accounts';
  }
  return null;
}

/** What the bank sent is kept, otherwise the earlier one. */
function chooseKept(
  a: StoredTransaction,
  b: StoredTransaction,
): [keep: StoredTransaction, drop: StoredTransaction] {
  for (const field of ['imported_id', 'imported_payee'] as const) {
    if (b[field] && !a[field]) return [b, a];
    if (a[field] && !b[field]) return [a, b];
  }
  return a.date < b.date ? [a, b] : [b, a];
}

class Merger {
  readonly #byId: Map<string, StoredTransaction>;

  constructor(readonly document: BudgetDocument) {
    this.#byId = new Map(document.transactions.map(item => [item.id, item]));
  }

  get(id: string): StoredTransaction {
    const transaction = this.#byId.get(id);
    if (!transaction) {
      throw new BudgetSourceError('not-found', `No transaction has id ${id}`);
    }
    return transaction;
  }

  write(id: string, fields: Partial<StoredTransaction>): void {
    this.#byId.set(id, { ...this.get(id), ...fields });
  }

  merge(firstId: string, secondId: string): string {
    const [keep, drop] = chooseKept(this.get(firstId), this.get(secondId));
    const keptParts = this.#partsOf(keep.id);
    const droppedParts = this.#partsOf(drop.id);
    const takesParts = keptParts.length === 0 && droppedParts.length > 0;
    for (const part of droppedParts) {
      if (takesParts) this.write(part.id, { parent_id: keep.id });
      else this.#byId.delete(part.id);
    }
    this.write(keep.id, {
      is_parent: keep.is_parent || takesParts,
      category:
        keep.is_parent || takesParts ? null : keep.category || drop.category,
      payee: keep.payee || drop.payee,
      notes: keep.notes || drop.notes,
      cleared: keep.cleared || drop.cleared,
      reconciled: keep.reconciled || drop.reconciled,
      schedule: keep.schedule || drop.schedule,
    });
    this.#byId.delete(drop.id);
    return keep.id;
  }

  finish(): BudgetDocument {
    return { ...this.document, transactions: [...this.#byId.values()] };
  }

  #partsOf(id: string): StoredTransaction[] {
    return [...this.#byId.values()].filter(({ parent_id }) => parent_id === id);
  }
}

/**
 * Makes one of two transactions, and of their other halves when they are
 * transfers. Follows Actual's
 * packages/loot-core/src/server/transactions/merge.ts.
 */
export function mergeTransactions(
  document: BudgetDocument,
  [firstId, secondId]: [string, string],
): { document: BudgetDocument; id: string } {
  const merger = new Merger(document);
  const a = merger.get(firstId);
  const b = merger.get(secondId);
  const obstacle =
    firstId === secondId ? 'It takes two transactions' : mergeObstacle(a, b);
  if (obstacle) throw new BudgetSourceError('cannot-merge', obstacle);

  const id = merger.merge(firstId, secondId);
  const { transfer_id: aHalf } = a;
  const { transfer_id: bHalf } = b;
  const half = aHalf && bHalf ? merger.merge(aHalf, bHalf) : (aHalf ?? bHalf);
  if (half) {
    const payee = aHalf ? a.payee : b.payee;
    const { transfer_acct } =
      document.payees.find(candidate => candidate.id === payee) ?? {};
    const isBetweenBudgetAccounts = document.accounts.some(
      account => account.id === transfer_acct && !account.offbudget,
    );
    merger.write(id, {
      transfer_id: half,
      payee,
      ...(isBetweenBudgetAccounts ? { category: null } : {}),
    });
    merger.write(half, { transfer_id: id });
  }
  return { document: merger.finish(), id };
}
