import {
  type ConditionContext,
  createConditionContext,
} from '../conditions/context';
import type { Account, CategoryGroup, Payee, Transaction } from '../types';

import type { BudgetDocument, StoredTransaction } from './document';

import { groupBy } from '@/lib/collections';

/** The payees with the names of accounts filled in for transfers. */
export function namedPayees(document: BudgetDocument): Payee[] {
  const names = new Map(document.accounts.map(({ id, name }) => [id, name]));
  return document.payees.map(payee =>
    payee.transfer_acct === null
      ? payee
      : { ...payee, name: names.get(payee.transfer_acct) ?? payee.name },
  );
}

export function groupedCategories(document: BudgetDocument): CategoryGroup[] {
  return document.categoryGroups.map(group => ({
    ...group,
    categories: document.categories
      .filter(category => category.group_id === group.id)
      .map(({ goal: _goal, ...category }) => category),
  }));
}

export function conditionContext(
  document: BudgetDocument,
  purpose: ConditionContext['purpose'],
): ConditionContext {
  return createConditionContext(purpose, {
    accounts: document.accounts,
    accountGroups: document.accountGroups,
    payees: namedPayees(document),
    categoryGroups: groupedCategories(document),
    savedFilters: document.filters,
  });
}

export function transferPayeeOf(
  document: BudgetDocument,
  accountId: string,
): Payee | undefined {
  return document.payees.find(payee => payee.transfer_acct === accountId);
}

export function offBudgetIds(accounts: readonly Account[]): Set<string> {
  return new Set(
    accounts.filter(({ offbudget }) => offbudget).map(({ id }) => id),
  );
}

/** Joins the parts of splits into their parent, newest first. */
export function joinSplits(
  transactions: readonly StoredTransaction[],
): Transaction[] {
  const partsByParent = groupBy(
    transactions.filter(({ is_child }) => is_child),
    ({ parent_id }) => parent_id,
  );
  return transactions
    .filter(({ is_child }) => !is_child)
    .map(transaction => {
      const parts = (partsByParent.get(transaction.id) ?? [])
        .toSorted((a, b) => b.sort_order - a.sort_order)
        .map(part => ({ ...part, subtransactions: [], error: null }));
      return {
        ...transaction,
        subtransactions: parts,
        error: splitError(transaction, parts),
      };
    })
    .sort(
      (a, b) => b.date.localeCompare(a.date) || b.sort_order - a.sort_order,
    );
}

function splitError(
  { is_parent, amount }: StoredTransaction,
  parts: readonly Pick<Transaction, 'amount'>[],
): Transaction['error'] {
  if (!is_parent) return null;
  const difference = parts.reduce((left, part) => left - part.amount, amount);
  return difference === 0
    ? null
    : { type: 'SplitTransactionError', version: 1, difference };
}
