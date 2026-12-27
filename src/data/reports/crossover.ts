import type { CrossoverMeta } from '../types';

import { categoriesForReport } from './categoryFilter';
import type { ReportData } from './reportData';
import { mean, median, medianWithoutOutliers } from './statistics';
import { type Period, resolveTimeFrame, toMonths } from './timeFrame';

import { sumBy } from '@/lib/collections';
import { sum } from '@/lib/money';
import {
  addMonths,
  monthOf,
  monthsBetween,
  monthsFrom,
  previousMonth,
} from '@/lib/months';

export type CrossoverPoint = {
  month: string;
  /** What the savings could pay out this month. */
  investmentIncome: number;
  /** Positive. Adjusted by `expenseAdjustmentFactor` in the projection. */
  expenses: number;
  savings: number;
  isProjection: boolean;
};

export type CrossoverReport = {
  points: CrossoverPoint[];
  /** The first month the savings pay for the expenses, within 50 years. */
  crossoverMonth: string | null;
  yearsToCrossover: number | null;
  /** The monthly income that is needed at the crossover. */
  targetIncome: number | null;
  /** The savings that give that income. */
  targetSavings: number | null;
  currentSavings: number;
  /** Per year, from how the savings grew. New savings count as growth. */
  historicalReturn: number | null;
};

const MOST_PROJECTED_MONTHS = 600;
const DEFAULT_WITHDRAWAL_RATE = 0.04;

const projections = { hampel: medianWithoutOutliers, median, mean };

/** Whole months only, so a window that slides ends with last month. */
function crossoverPeriod(
  { today, transactions }: ReportData,
  { timeFrame }: CrossoverMeta,
): Period {
  const latest = previousMonth(monthOf(today));
  const earliest = monthOf(transactions[0]?.date ?? latest);
  if (!timeFrame || timeFrame.mode === 'full') {
    return { start: earliest, end: latest };
  }
  const { start, end } = toMonths(resolveTimeFrame(timeFrame, { today }));
  const shift = timeFrame.mode === 'sliding-window' ? -1 : 0;
  const clamp = (month: string) => {
    const shifted = addMonths(month, shift);
    if (shifted < earliest) return earliest;
    return shifted > latest ? latest : shifted;
  };
  return { start: clamp(start), end: clamp(end) };
}

function monthlyGrowth(savings: readonly number[]): number | null {
  if (savings.length < 2) return null;
  const first = savings.find(balance => balance !== 0) ?? 0;
  const last = savings.at(-1) ?? 0;
  if (first <= 0 || last <= 0) return 0;
  return (last / first) ** (1 / (savings.length - 1)) - 1;
}

/** Follows Actual's reports/spreadsheets/crossover-spreadsheet.ts. */
export function crossoverReport(
  data: ReportData,
  meta: CrossoverMeta,
): CrossoverReport {
  const { transactions, accounts, today } = data;
  const {
    expenseCategoryIds,
    incomeAccountIds = accounts.map(({ id }) => id),
    showHiddenCategories = false,
    safeWithdrawalRate = DEFAULT_WITHDRAWAL_RATE,
    estimatedReturn = null,
    expenseAdjustmentFactor = 1,
    projectionType = 'hampel',
  } = meta;
  const period = crossoverPeriod(data, meta);
  const months = monthsFrom(period.start, period.end);
  const monthlyRate = safeWithdrawalRate / 12;

  const categoryIds = new Set(
    categoriesForReport(data, {
      kind: expenseCategoryIds ? 'all' : 'expense',
      includeHidden: showHiddenCategories,
    })
      .map(({ id }) => id)
      .filter(id => expenseCategoryIds?.includes(id) ?? true),
  );
  const spentByMonth = sumBy(
    transactions.filter(({ category }) => categoryIds.has(category ?? '')),
    ({ date }) => monthOf(date),
    ({ amount }) => amount,
  );
  const saved = transactions.filter(({ account }) =>
    incomeAccountIds.includes(account),
  );
  const savedByMonth = sumBy(
    saved,
    ({ date }) => monthOf(date),
    ({ amount }) => amount,
  );
  let savings = sum(
    [...savedByMonth]
      .filter(([month]) => month < period.start)
      .map(([, amount]) => amount),
  );
  const points = months.map((month): CrossoverPoint => {
    savings += savedByMonth.get(month) ?? 0;
    return {
      month,
      investmentIncome: Math.round(savings * monthlyRate),
      expenses: 0 - (spentByMonth.get(month) ?? 0),
      savings,
      isProjection: false,
    };
  });

  const growth = monthlyGrowth(points.map(point => point.savings));
  const monthlyReturn =
    estimatedReturn === null
      ? (growth ?? 0)
      : (1 + estimatedReturn) ** (1 / 12) - 1;
  const usual = projections[projectionType](
    points.map(point => point.expenses),
  );
  const expenses = Math.round(Math.max(0, usual) * expenseAdjustmentFactor);

  let balance = savings;
  let crossoverMonth: string | null = null;
  const canProject = incomeAccountIds.length > 0 && expenses > 0;
  for (let ahead = 1; canProject && ahead <= MOST_PROJECTED_MONTHS; ahead++) {
    balance =
      (balance + (meta.expectedContribution ?? 0)) * (1 + monthlyReturn);
    const month = addMonths(period.end, ahead);
    const investmentIncome = Math.round(balance * monthlyRate);
    points.push({
      month,
      investmentIncome,
      expenses,
      savings: Math.round(balance),
      isProjection: true,
    });
    if (investmentIncome >= expenses) {
      crossoverMonth = month;
      break;
    }
  }

  return {
    points,
    crossoverMonth,
    yearsToCrossover:
      crossoverMonth === null
        ? null
        : Math.max(0, monthsBetween(monthOf(today), crossoverMonth)) / 12,
    targetIncome: crossoverMonth === null ? null : expenses,
    targetSavings:
      crossoverMonth === null || monthlyRate === 0
        ? null
        : Math.round(expenses / monthlyRate),
    currentSavings: savings,
    historicalReturn: growth === null ? null : (1 + growth) ** 12 - 1,
  };
}
