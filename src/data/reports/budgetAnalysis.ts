import type { BudgetAnalysisMeta, BudgetMonth } from '../types';

import { allowsCategory, categoriesForReport } from './categoryFilter';
import type { ReportData } from './reportData';
import { type Period, resolveTimeFrame, toMonths } from './timeFrame';

import { sum } from '@/lib/money';
import { previousMonth } from '@/lib/months';

export type BudgetAnalysisPoint = {
  month: string;
  budgeted: number;
  /** Zero or negative. */
  spent: number;
  /** What the categories have left at the end of the month. */
  balance: number;
  /** Overspending of the month before that did not roll over. Zero or more. */
  overspendingAdjustment: number;
};

export type BudgetAnalysisReport = {
  points: BudgetAnalysisPoint[];
  budgeted: number;
  /** Zero or negative. */
  spent: number;
  overspendingAdjustment: number;
  /** Overspending of the last month, which the month after it will take. */
  finalOverspendingAdjustment: number;
};

/** The months to read, from the one before the first. */
export function budgetAnalysisMonths(
  data: ReportData,
  meta: BudgetAnalysisMeta,
): Period {
  const { start, end } = toMonths(
    resolveTimeFrame(meta.timeFrame, {
      today: data.today,
      latestTransaction: data.transactions.at(-1)?.date,
    }),
  );
  return { start: previousMonth(start), end };
}

/** `months` are the budgets from `budgetAnalysisMonths`, as far as they exist. */
export function budgetAnalysisReport(
  data: ReportData,
  meta: BudgetAnalysisMeta,
  months: readonly BudgetMonth[],
): BudgetAnalysisReport {
  const ids = new Set(
    categoriesForReport(data, {
      kind: 'expense',
      includeHidden: meta.showHiddenCategories ?? false,
    })
      .filter(({ id }) => allowsCategory(id, meta, data))
      .map(({ id }) => id),
  );
  const read = ({ month, categoryGroups }: BudgetMonth) => {
    const categories = categoryGroups
      .flatMap(group => (group.is_income ? [] : group.categories))
      .filter(({ id }) => ids.has(id));
    const lost = categories.filter(
      ({ balance, carryover }) => balance < 0 && !carryover,
    );
    return {
      month,
      budgeted: sum(categories.map(({ budgeted }) => budgeted)),
      spent: sum(categories.map(({ spent }) => spent)),
      balance: sum(categories.map(({ balance }) => balance)),
      overspent: 0 - sum(lost.map(({ balance }) => balance)),
    };
  };

  const { start } = budgetAnalysisMonths(data, meta);
  const [before, ...others] = months.map(read);
  const isBefore = before?.month === start;
  let overspentBefore = isBefore ? before.overspent : 0;
  const inPeriod = before && !isBefore ? [before, ...others] : others;
  const points = inPeriod.map(({ overspent, ...point }) => {
    const overspendingAdjustment = overspentBefore;
    overspentBefore = overspent;
    return { ...point, overspendingAdjustment };
  });
  return {
    points,
    budgeted: sum(points.map(({ budgeted }) => budgeted)),
    spent: sum(points.map(({ spent }) => spent)),
    overspendingAdjustment: sum(
      points.map(point => point.overspendingAdjustment),
    ),
    finalOverspendingAdjustment: overspentBefore,
  };
}
