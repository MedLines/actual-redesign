import { BudgetSourceError } from '../../BudgetSourceError';
import { findById, removeById, updateById } from '../collections';
import type { BudgetDocument } from '../document';
import { transferPayeeOf } from '../lookups';
import { addTransactions } from '../transactions/addTransactions';
import { TransactionEditor } from '../transactions/TransactionEditor';

import { accountBalance } from './accountBalance';
import { notLinked } from './createAccount';

export function deleteAccount(
  document: BudgetDocument,
  id: string,
): BudgetDocument {
  const editor = new TransactionEditor(document);
  const { transactions } = document;
  const own = new Set(
    transactions.filter(({ account }) => account === id).map(row => row.id),
  );
  for (const { id: otherId, transfer_id: half, account } of transactions) {
    // The money did move, so the other account keeps its half as a payment.
    if (account !== id && half && own.has(half)) {
      editor.releaseTransfer(otherId);
    }
  }
  for (const ownId of own) editor.remove(ownId);
  return {
    ...editor.finish(),
    accounts: removeById(document.accounts, id),
    payees: document.payees.filter(({ transfer_acct }) => transfer_acct !== id),
  };
}

export function closeAccount(
  document: BudgetDocument,
  id: string,
  today: string,
  transferAccountId?: string,
  category?: string,
): BudgetDocument {
  if (findById(document.accounts, id).closed) return document;
  if (!document.transactions.some(({ account }) => account === id)) {
    return deleteAccount(document, id);
  }
  const balance = accountBalance(document, id);
  if (balance !== 0 && (!transferAccountId || transferAccountId === id)) {
    throw new BudgetSourceError(
      'balance-not-zero',
      'The balance has to go to another account',
    );
  }
  const target = transferAccountId
    ? transferPayeeOf(document, transferAccountId)
    : undefined;
  const emptied =
    balance !== 0 && target
      ? addTransactions(
          document,
          id,
          [
            {
              date: today,
              amount: -balance,
              payee: target.id,
              category: category ?? null,
              notes: 'Closing account',
            },
          ],
          { runRules: false },
        ).document
      : document;
  return {
    ...emptied,
    accounts: updateById(emptied.accounts, id, { ...notLinked, closed: true }),
  };
}
