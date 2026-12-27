import type {
  SubtransactionUpdate,
  Transaction,
  TransactionUpdate,
} from '../../types';
import { createId, findById } from '../collections';
import type { BudgetDocument, StoredTransaction } from '../document';
import { transferPayeeOf } from '../lookups';

import { otherHalfOf } from './otherHalf';

const inheritedFields = [
  'account',
  'date',
  'cleared',
  'reconciled',
  'starting_balance_flag',
] as const;

/**
 * Changes transactions while keeping what belongs together: the two halves of a
 * transfer, a split and its parts, and categories only where they count.
 */
export class TransactionEditor {
  readonly #document: BudgetDocument;
  readonly #byId: Map<string, StoredTransaction>;
  readonly #runTransfers: boolean;
  #nextSortOrder: number;

  constructor(document: BudgetDocument, { runTransfers = true } = {}) {
    this.#document = document;
    this.#runTransfers = runTransfers;
    this.#byId = new Map(document.transactions.map(item => [item.id, item]));
    this.#nextSortOrder =
      document.transactions.reduce(
        (highest, { sort_order }) => Math.max(highest, sort_order),
        0,
      ) + 1;
  }

  finish(): BudgetDocument {
    return { ...this.#document, transactions: [...this.#byId.values()] };
  }

  get(id: string): StoredTransaction {
    return this.#byId.get(id) ?? findById(this.#document.transactions, id);
  }

  has(id: string): boolean {
    return this.#byId.has(id);
  }

  partsOf(parentId: string): StoredTransaction[] {
    return [...this.#byId.values()].filter(
      ({ parent_id }) => parent_id === parentId,
    );
  }

  /** Adds a transaction above the others of its day. */
  insert(
    transaction: Omit<StoredTransaction, 'id' | 'sort_order'>,
    parts: SubtransactionUpdate[] = [],
  ): string {
    const id = createId();
    this.#write({ ...transaction, id, sort_order: this.#nextSortOrder });
    this.#nextSortOrder += 1;
    if (parts.length > 0) this.#replaceParts(id, parts);
    this.#syncTransfer(id);
    return id;
  }

  update(
    id: string,
    { subtransactions, payee_name: _payeeName, ...fields }: TransactionUpdate,
  ): void {
    const before = this.get(id);
    this.#write({ ...before, ...fields });
    if (subtransactions) this.#replaceParts(id, subtransactions);
    if (this.get(id).is_parent) this.#passToParts(before);
    this.#syncTransfer(id);
  }

  /** Like `update`, for the fields that only the bank fills in as well. */
  updateImported(id: string, fields: Partial<StoredTransaction>): void {
    const before = this.get(id);
    this.#write({ ...before, ...fields });
    if (before.is_parent) this.#passToParts(before);
    this.#syncTransfer(id);
  }

  remove(id: string): void {
    const transaction = this.#byId.get(id);
    if (!transaction) return;
    for (const part of this.partsOf(id)) this.remove(part.id);
    this.#byId.delete(id);
    this.#releaseOtherHalf(transaction);

    const { parent_id: parentId } = transaction;
    if (parentId && this.has(parentId) && this.partsOf(parentId).length === 0) {
      this.#write({ ...this.get(parentId), is_parent: false });
    }
  }

  /** Joins two transactions into a transfer without changing their amounts. */
  link(id: string, otherId: string): void {
    const payeeFor = (transaction: StoredTransaction) =>
      transferPayeeOf(this.#document, transaction.account)?.id ?? null;
    const [first, second] = [this.get(id), this.get(otherId)];
    this.#write({ ...first, transfer_id: otherId, payee: payeeFor(second) });
    this.#write({ ...second, transfer_id: id, payee: payeeFor(first) });
    this.#clearUnneededCategories(id);
  }

  /** Leaves one half of a transfer as an ordinary transaction. */
  releaseTransfer(id: string): void {
    const { transfer_id: otherId, ...half } = this.get(id);
    this.#write({ ...half, transfer_id: null, payee: null });
    if (otherId && this.has(otherId)) {
      this.#write({ ...this.get(otherId), transfer_id: null });
    }
  }

  #isOffBudget(accountId: string): boolean {
    return findById(this.#document.accounts, accountId).offbudget;
  }

  #write(transaction: StoredTransaction): void {
    const takesCategory =
      !transaction.is_parent && !this.#isOffBudget(transaction.account);
    this.#byId.set(
      transaction.id,
      takesCategory ? transaction : { ...transaction, category: null },
    );
  }

  #replaceParts(parentId: string, parts: SubtransactionUpdate[]): void {
    const kept = new Set(parts.map(({ id }) => id));
    for (const part of this.partsOf(parentId)) {
      if (kept.has(part.id)) continue;
      this.#byId.delete(part.id);
      this.#releaseOtherHalf(part);
    }
    if (parts.length === 0) {
      this.#write({ ...this.get(parentId), is_parent: false });
      return;
    }
    const whole = this.get(parentId);
    const parent = { ...whole, is_parent: true };
    // Its parts can be transfers, a split as a whole cannot.
    if (this.#transferAccountOf(whole)) parent.payee = null;
    this.#write(parent);

    parts.forEach((part, index) => {
      const id = part.id && this.has(part.id) ? part.id : createId();
      const existing = this.#byId.get(id);
      this.#write({
        ...parent,
        imported_id: null,
        imported_payee: null,
        transfer_id: null,
        notes: null,
        ...existing,
        category: existing ? existing.category : whole.category,
        payee: existing ? existing.payee : whole.payee,
        ...part,
        id,
        is_parent: false,
        is_child: true,
        parent_id: parentId,
        sort_order: 0 - index,
      });
      this.#syncTransfer(id);
    });
  }

  #passToParts(before: StoredTransaction): void {
    const parent = this.get(before.id);
    for (const part of this.partsOf(parent.id)) {
      const inherited = Object.fromEntries(
        inheritedFields.map(field => [field, parent[field]]),
      );
      const followsPayee = part.payee === before.payee;
      this.#write({
        ...part,
        ...inherited,
        payee: followsPayee ? parent.payee : part.payee,
      });
      this.#syncTransfer(part.id);
    }
  }

  #transferAccountOf({ payee }: Pick<Transaction, 'payee'>): string | null {
    if (payee === null) return null;
    const { payees } = this.#document;
    return payees.find(({ id }) => id === payee)?.transfer_acct ?? null;
  }

  /** Follows onUpdate in Actual's server/transactions/transfer.ts. */
  #syncTransfer(id: string): void {
    if (!this.#runTransfers) return;
    const transaction = this.get(id);
    const otherAccount = transaction.is_parent
      ? null
      : this.#transferAccountOf(transaction);
    if (!otherAccount || otherAccount === transaction.account) {
      this.#releaseOtherHalf(transaction);
      this.#write({ ...this.get(id), transfer_id: null });
      return;
    }
    const { transfer_id: otherId } = transaction;
    if (otherId && this.has(otherId)) {
      this.#updateOtherHalf(transaction, otherId, otherAccount);
    } else {
      this.#addOtherHalf(transaction, otherAccount);
    }
    this.#clearUnneededCategories(id);
  }

  #addOtherHalf(transaction: StoredTransaction, account: string): void {
    const half = otherHalfOf(
      transaction,
      account,
      this.#document,
      this.#nextSortOrder,
    );
    this.#nextSortOrder += 1;
    this.#write(half);
    this.#write({
      ...transaction,
      transfer_id: half.id,
      schedule: half.schedule,
    });
  }

  #updateOtherHalf(
    transaction: StoredTransaction,
    otherId: string,
    account: string,
  ): void {
    this.#write({
      ...this.get(otherId),
      account,
      payee: transferPayeeOf(this.#document, transaction.account)?.id ?? null,
      amount: -transaction.amount,
      notes: transaction.notes,
      schedule: transaction.schedule,
    });
  }

  /** A part of a split stays as an ordinary part, or the split breaks. */
  #releaseOtherHalf({ transfer_id: otherId }: StoredTransaction): void {
    const other = otherId ? this.#byId.get(otherId) : undefined;
    if (!other) return;
    if (other.is_child) {
      this.#write({ ...other, transfer_id: null, payee: null });
    } else {
      this.#byId.delete(other.id);
    }
  }

  /** Money that stays on budget, or off it, is not spent on anything. */
  #clearUnneededCategories(id: string): void {
    const half = this.get(id);
    const other = half.transfer_id ? this.#byId.get(half.transfer_id) : null;
    if (
      !other ||
      this.#isOffBudget(half.account) !== this.#isOffBudget(other.account)
    ) {
      return;
    }
    this.#write({ ...half, category: null });
    this.#write({ ...other, category: null });
  }
}
