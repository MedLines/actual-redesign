import type { Transaction } from '../types';

import type { ReportData } from './reportData';

import { groupBy, sumBy } from '@/lib/collections';
import { sum } from '@/lib/money';

/** What went out of one account, by category group, largest first. */
export type MoneyFlowAccount = {
  id: string;
  name: string;
  amount: number;
  groups: {
    id: string;
    /** `null` for what has no category, whose id is `uncategorized`. */
    name: string | null;
    /** Negative when more came back to this account than went out of it. */
    amount: number;
  }[];
};

const UNCATEGORIZED = 'uncategorized';

function largestFirst<Item extends { amount: number }>(items: Item[]): Item[] {
  return items
    .filter(({ amount }) => amount !== 0)
    .sort((a, b) => b.amount - a.amount);
}

/**
 * Splits what the groups of the flow add up to by account. `amounts` are the
 * totals by category: one that got more than it spent is a source of money, so
 * its transactions are left out here as well.
 */
export function flowByAccount(
  rows: readonly Transaction[],
  amounts: ReadonlyMap<string | null, number>,
  { accounts, categoryGroups }: ReportData,
): MoneyFlowAccount[] {
  const groupOf = new Map<string | null, { id: string; name: string | null }>([
    [null, { id: UNCATEGORIZED, name: null }],
    ...categoryGroups.flatMap(group =>
      group.categories.map(({ id }) => [id, group] as const),
    ),
  ]);
  const spent = rows.filter(
    ({ category }) => groupOf.has(category) && (amounts.get(category) ?? 0) < 0,
  );
  const spentByAccount = groupBy(spent, ({ account }) => account);
  return largestFirst(
    accounts.map(({ id, name }) => {
      const byGroup = sumBy(
        spentByAccount.get(id) ?? [],
        ({ category }) => groupOf.get(category),
        ({ amount }) => 0 - amount,
      );
      const groups = largestFirst(
        [...byGroup].flatMap(([group, amount]) =>
          group ? [{ id: group.id, name: group.name, amount }] : [],
        ),
      );
      return { id, name, amount: sum(groups.map(row => row.amount)), groups };
    }),
  );
}
