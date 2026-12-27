import { createId } from '../../collections';
import type { BudgetDraft } from '../BudgetDraft';
import type { DraftPart, DraftTransaction } from '../draftTransactions';

import type {
  Ynab4Budget,
  Ynab4SubTransaction,
  Ynab4Transaction,
} from './types';

import { toCents } from '@/lib/money';

const incomeCategories = [
  'Category/__ImmediateIncome__',
  'Category/__DeferredIncome__',
];

const livePartsOf = ({ subTransactions }: Ynab4Transaction) =>
  (subTransactions ?? []).filter(({ isTombstone }) => !isTombstone);

export function importTransactions(
  draft: BudgetDraft,
  { transactions, payees }: Ynab4Budget,
): void {
  const payeeNames = new Map(
    payees.map(({ entityId, name }) => [entityId, name]),
  );
  const live = transactions.filter(transaction => {
    if (transaction.isTombstone) draft.leaveOut('transactions', 'deleted');
    else if (!draft.idOf(transaction.accountId)) {
      draft.leaveOut('transactions', 'account-deleted');
    } else return true;
    return false;
  });
  // Transfers name their other half, so every id has to be there first.
  for (const transaction of live) {
    for (const { entityId } of [transaction, ...livePartsOf(transaction)]) {
      draft.ids.set(entityId, createId());
    }
  }

  const readPart = (item: Ynab4SubTransaction): DraftPart => {
    const transfer_id = draft.idOf(item.transferTransactionId);
    return {
      id: draft.idOf(item.entityId) ?? createId(),
      amount: toCents(item.amount),
      category: incomeCategories.includes(item.categoryId ?? '')
        ? draft.incomeCategoryId
        : draft.idOf(item.categoryId),
      notes: item.memo || null,
      transfer_id,
      payee: transfer_id
        ? draft.transferPayeeOf(item.targetAccountId)
        : draft.idOf(item.payeeId),
      imported_payee: transfer_id
        ? null
        : (payeeNames.get(item.payeeId ?? '') ?? null),
    };
  };

  draft.addTransactions(
    live.flatMap((transaction): DraftTransaction[] => {
      const account = draft.idOf(transaction.accountId);
      if (!account) return [];
      const reconciled = transaction.cleared === 'Reconciled';
      return [
        {
          ...readPart(transaction),
          account,
          date: transaction.date,
          cleared: reconciled || transaction.cleared === 'Cleared',
          reconciled,
          imported_id: null,
          parts: livePartsOf(transaction).map(readPart),
        },
      ];
    }),
  );
}
