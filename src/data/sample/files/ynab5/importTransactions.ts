import { createId } from '../../collections';
import type { BudgetDraft } from '../BudgetDraft';
import type { DraftPart, DraftTransaction } from '../draftTransactions';

import type { Flags } from './flags';
import { matchSplitTransfers } from './matchSplitTransfers';
import type { Ynab5Budget, Ynab5Part } from './types';

import { groupBy } from '@/lib/collections';

const STARTING_BALANCE = 'Starting Balance';

/** From amountFromYnab in Actual's packages/loot-core/src/server/importers/ynab5.ts. */
export function toCentsFromYnab(amount: number): number {
  const cents = Math.round(amount / 10);
  return cents === 0 ? 0 : cents;
}

/** Follows importTransactions in the same file. */
export function importTransactions(
  draft: BudgetDraft,
  budget: Ynab5Budget,
  flags: Flags,
): void {
  const payeeNames = new Map(budget.payees.map(({ id, name }) => [id, name]));
  const live = budget.transactions.filter(transaction => {
    if (transaction.deleted) draft.leaveOut('transactions', 'deleted');
    else if (!draft.idOf(transaction.account_id)) {
      draft.leaveOut('transactions', 'account-deleted');
    } else return true;
    return false;
  });
  const liveParts = budget.subtransactions.filter(({ deleted }) => !deleted);
  const partsByParent = groupBy(
    liveParts,
    ({ transaction_id }) => transaction_id,
  );
  // Transfers name their other half, so every id has to be there first.
  for (const { id } of [...live, ...liveParts]) draft.ids.set(id, createId());
  const splitTransfers = matchSplitTransfers(live, liveParts);

  const readPart = (item: Ynab5Part): DraftPart => ({
    id: draft.idOf(item.id) ?? createId(),
    amount: toCentsFromYnab(item.amount),
    category: draft.idOf(item.category_id),
    notes: item.memo || null,
    transfer_id: draft.idOf(splitTransfers.get(item.id)),
    ...(item.transfer_account_id
      ? {
          payee: draft.transferPayeeOf(item.transfer_account_id),
          imported_payee: null,
        }
      : {
          payee: draft.idOf(item.payee_id),
          imported_payee: payeeNames.get(item.payee_id ?? '') ?? null,
        }),
  });

  draft.addTransactions(
    live.flatMap((item): DraftTransaction[] => {
      const account = draft.idOf(item.account_id);
      if (!account) return [];
      const part = readPart(item);
      const isStartingBalance =
        payeeNames.get(item.payee_id ?? '') === STARTING_BALANCE &&
        part.category === draft.incomeCategoryId;
      return [
        {
          ...part,
          ...(isStartingBalance && {
            category: draft.startingBalancesId,
            payee: null,
          }),
          account,
          date: item.date,
          notes: flags.notesFor(item),
          cleared: item.cleared !== 'uncleared',
          reconciled: item.cleared === 'reconciled',
          imported_id: item.import_id || null,
          transfer_id:
            draft.idOf(item.transfer_transaction_id) ?? part.transfer_id,
          parts: (partsByParent.get(item.id) ?? []).map(readPart),
        },
      ];
    }),
  );
}
