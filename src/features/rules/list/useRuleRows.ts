import { useMemo } from 'react';

import { scheduleOf, setsCategory } from '../ruleParts';

import { sortableTransactions } from './sortableTransactions';

import {
  type Rule,
  type Transaction,
  useAccounts,
  useCategoryGroups,
  useDates,
  usePayees,
  useRuleMatches,
  useRules,
  useTransactions,
} from '@/data';

export type RuleRowData = {
  rule: Rule;
  /** The transactions of this year that it matches. */
  count: number;
  scheduleId: string | null;
};

function rowsOf(
  rules: readonly Rule[],
  matches: ReadonlyMap<string, readonly string[]>,
  thisYear: ReadonlySet<string>,
): RuleRowData[] {
  return rules.map(rule => ({
    rule,
    count: (matches.get(rule.id) ?? []).filter(id => thisYear.has(id)).length,
    scheduleId: scheduleOf(rule),
  }));
}

function payeesWithoutRule(
  sortable: readonly Transaction[],
  sortedIds: ReadonlySet<string>,
): Set<string> {
  const payees = new Set(sortable.flatMap(({ payee }) => payee ?? []));
  for (const { id, payee } of sortable) {
    if (payee && sortedIds.has(id)) payees.delete(payee);
  }
  return payees;
}

/** Every rule with how often it was used, and what they sorted together. */
export function useRuleRows() {
  const { today } = useDates();
  const rules = useRules();
  const matches = useRuleMatches();
  const transactions = useTransactions();
  const payees = usePayees();
  const accounts = useAccounts();
  const categoryGroups = useCategoryGroups();
  const yearStart = `${today.slice(0, 4)}-01-01`;

  const data = useMemo(() => {
    if (
      !rules.data ||
      !matches.data ||
      !transactions.data ||
      !payees.data ||
      !accounts.data ||
      !categoryGroups.data
    ) {
      return undefined;
    }
    const all = transactions.data.transactions.filter(
      ({ date }) => date >= yearStart && date <= today,
    );
    const thisYear = new Set(
      all.flatMap(({ id, subtransactions }) => [
        id,
        ...subtransactions.map(part => part.id),
      ]),
    );
    const sortedIds = new Set(
      rules.data
        .filter(rule => setsCategory(rule) && scheduleOf(rule) === null)
        .flatMap(({ id }) => matches.data.get(id) ?? []),
    );
    const sortable = sortableTransactions(transactions.data.transactions, {
      payees: payees.data,
      accounts: accounts.data,
      categoryGroups: categoryGroups.data,
    });
    const sortableThisYear = sortable.filter(({ id }) => thisYear.has(id));
    return {
      rows: rowsOf(rules.data, matches.data, thisYear),
      /** The payees that have spending no rule gives a category to. */
      unsortedPayees: payeesWithoutRule(sortable, sortedIds),
      sortedCount: sortableThisYear.filter(({ id }) => sortedIds.has(id))
        .length,
      totalCount: sortableThisYear.length,
    };
  }, [
    rules.data,
    matches.data,
    transactions.data,
    payees.data,
    accounts.data,
    categoryGroups.data,
    yearStart,
    today,
  ]);

  return {
    data,
    isError: rules.isError || matches.isError || transactions.isError,
    refetch: () => {
      void rules.refetch();
      void matches.refetch();
      void transactions.refetch();
    },
  };
}
