import type { Ynab5Subtransaction, Ynab5Transaction } from './types';

import { groupBy } from '@/lib/collections';

const matchKey = (
  accountId: string,
  otherAccountId: string | null | undefined,
  date: string,
  amount: number,
  memo: string | null | undefined,
): string =>
  JSON.stringify([accountId, otherAccountId, date, amount, memo ?? '']);

/**
 * YNAB does not say which transaction is the other half of a transfer that is a
 * part of a split. It is the one with the same accounts, date and memo and the
 * opposite amount. The result has both halves, each by the other's id.
 */
export function matchSplitTransfers(
  transactions: readonly Ynab5Transaction[],
  parts: readonly Ynab5Subtransaction[],
): Map<string, string> {
  const waiting = groupBy(
    transactions.filter(
      ({ transfer_account_id, transfer_transaction_id }) =>
        transfer_account_id && !transfer_transaction_id,
    ),
    item =>
      matchKey(
        item.account_id,
        item.transfer_account_id,
        item.date,
        item.amount,
        item.memo,
      ),
  );
  const parents = new Map(transactions.map(item => [item.id, item]));
  const matches = new Map<string, string>();
  for (const part of parts) {
    const parent = parents.get(part.transaction_id);
    if (!parent || !part.transfer_account_id) continue;
    const key = matchKey(
      part.transfer_account_id,
      parent.account_id,
      parent.date,
      0 - part.amount,
      part.memo,
    );
    const otherHalf = waiting.get(key)?.shift();
    if (!otherHalf) continue;
    matches.set(part.id, otherHalf.id);
    matches.set(otherHalf.id, part.id);
  }
  return matches;
}
