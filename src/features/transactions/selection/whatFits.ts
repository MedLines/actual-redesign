import type { Transaction } from '@/data';

const isPair = (
  transactions: readonly Transaction[],
): transactions is readonly [Transaction, Transaction] =>
  transactions.length === 2;

/** Two opposite amounts in two accounts. */
export function transferPair(
  transactions: readonly Transaction[],
): [string, string] | null {
  if (!isPair(transactions)) return null;
  const [a, b] = transactions;
  const fits =
    a.account !== b.account &&
    a.amount + b.amount === 0 &&
    transactions.every(row => row.transfer_id === null && !row.is_parent);
  return fits ? [a.id, b.id] : null;
}

/** The same amount twice in one account. */
export function mergePair(
  transactions: readonly Transaction[],
): [string, string] | null {
  if (!isPair(transactions)) return null;
  const [a, b] = transactions;
  const areOtherTransfers =
    a.transfer_id !== null && b.transfer_id !== null && a.payee !== b.payee;
  return a.account === b.account && a.amount === b.amount && !areOtherTransfers
    ? [a.id, b.id]
    : null;
}

/** Several of one day and one account can become the parts of a split. */
export function canBecomeSplit(transactions: readonly Transaction[]): boolean {
  const [first] = transactions;
  return (
    transactions.length > 1 &&
    transactions.every(
      row =>
        row.date === first?.date &&
        row.account === first.account &&
        !row.is_parent &&
        !row.reconciled,
    )
  );
}

export function canUnsplit(transactions: readonly Transaction[]): boolean {
  return (
    transactions.length > 0 &&
    transactions.every(row => row.is_parent && !row.reconciled)
  );
}

export const areLinked = (transactions: readonly Transaction[]) =>
  transactions.length > 0 &&
  transactions.every(({ schedule }) => schedule !== null);

export const areCleared = (transactions: readonly Transaction[]) =>
  transactions.every(({ cleared }) => cleared);
