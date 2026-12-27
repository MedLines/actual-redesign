import type { BudgetMonth, SankeyMeta } from '../types';

import { type AccountTransfer, accountTransfers } from './accountTransfers';
import { allowsCategory } from './categoryFilter';
import { flowByAccount, type MoneyFlowAccount } from './flowByAccount';
import { buildFlow, type FlowEntry, type MoneyFlowGraph } from './flowGraph';
import {
  filterTransactions,
  isOnBudget,
  type ReportData,
  staysOnBudget,
} from './reportData';
import { type Period, resolveTimeFrame, toMonths } from './timeFrame';

import { sumBy } from '@/lib/collections';
import { sum } from '@/lib/money';
import { monthOf } from '@/lib/months';

export type MoneyFlowReport = MoneyFlowGraph & {
  /**
   * The accounts the money went out of. They add up to what the category groups
   * add up to. Empty for a budget, which is not by account.
   */
  accounts: MoneyFlowAccount[];
  /** Between accounts on the budget, largest first. Empty for a budget. */
  transfers: AccountTransfer[];
};

export function moneyFlowMonths(data: ReportData, meta: SankeyMeta): Period {
  return toMonths(
    resolveTimeFrame(meta.timeFrame, {
      today: data.today,
      latestTransaction: data.transactions.at(-1)?.date,
    }),
  );
}

/** Where the money went: what came in, by category what went out, and the rest. */
export function spentFlowReport(
  data: ReportData,
  meta: SankeyMeta,
): MoneyFlowReport {
  const { start, end } = moneyFlowMonths(data, meta);
  const inPeriod = filterTransactions(data, meta).filter(row => {
    const month = monthOf(row.date);
    return month >= start && month <= end && isOnBudget(row, data);
  });
  const rows = inPeriod.filter(row => !staysOnBudget(row, data));
  const amounts = sumBy(
    rows,
    ({ category }) => category,
    ({ amount }) => amount,
  );
  const entries = data.categoryGroups.flatMap(group =>
    group.categories.map(({ id, name, is_income: isIncome }): FlowEntry => {
      const amount = amounts.get(id) ?? 0;
      return {
        id,
        name,
        groupId: group.id,
        groupName: group.name,
        isIncome,
        amount: isIncome ? amount : 0 - amount,
      };
    }),
  );
  const uncategorized = amounts.get(null) ?? 0;
  const kept = sum(amounts.values());
  const graph = buildFlow(
    entries,
    [
      { kind: 'uncategorized', amount: uncategorized },
      { kind: 'from-savings', amount: -kept },
    ],
    [
      { kind: 'uncategorized', amount: -uncategorized },
      { kind: 'kept', amount: kept },
    ],
    meta,
  );
  return {
    ...graph,
    accounts: flowByAccount(rows, amounts, data),
    transfers: accountTransfers(inPeriod, data),
  };
}

/** What the money was planned for. `months` are the budgets of the period. */
export function budgetedFlowReport(
  data: ReportData,
  meta: SankeyMeta,
  months: readonly BudgetMonth[],
): MoneyFlowReport {
  const amounts = sumBy(
    months.flatMap(({ categoryGroups }) =>
      categoryGroups.flatMap(group =>
        group.is_income
          ? group.categories.map(({ id, received }) => ({
              id,
              amount: received,
            }))
          : group.categories.map(({ id, budgeted }) => ({
              id,
              amount: budgeted,
            })),
      ),
    ),
    ({ id }) => id,
    ({ amount }) => amount,
  );
  const entries = data.categoryGroups.flatMap(group =>
    group.categories
      .filter(({ id }) => allowsCategory(id, meta, data))
      .map(({ id, name, is_income: isIncome }): FlowEntry => ({
        id,
        name,
        groupId: group.id,
        groupName: group.name,
        isIncome,
        amount: amounts.get(id) ?? 0,
      })),
  );

  const first = months[0];
  const last = months.at(-1);
  if (first?.type !== 'envelope' || last?.type !== 'envelope') {
    const planned = entries.map(({ isIncome, amount }) =>
      isIncome ? amount : 0 - amount,
    );
    const kept = sum(planned);
    const graph = buildFlow(
      entries,
      [{ kind: 'from-savings', amount: -kept }],
      [{ kind: 'kept', amount: kept }],
      meta,
    );
    return { ...graph, accounts: [], transfers: [] };
  }
  const overspent = months.map(month =>
    month.type === 'envelope' ? month.lastMonthOverspent : 0,
  );
  const graph = buildFlow(
    entries,
    [
      { kind: 'from-before', amount: first.fromLastMonth },
      { kind: 'overbudgeted', amount: -last.toBudget },
    ],
    [
      { kind: 'overspent-before', amount: -sum(overspent) },
      { kind: 'for-next-month', amount: last.forNextMonth },
      { kind: 'to-budget', amount: last.toBudget },
    ],
    meta,
  );
  return { ...graph, accounts: [], transfers: [] };
}
