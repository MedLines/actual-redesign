import type { BalanceForecastMeta, BudgetMonth } from '../types';

import {
  type BalanceForecastReport,
  DEFAULT_FORECAST_MONTHS,
  lowestPoint,
} from './balanceForecast';
import { isOnBudget, type ReportData } from './reportData';
import type { Period } from './timeFrame';

import { sum } from '@/lib/money';
import { addMonths, monthEnd, monthOf, monthsFrom } from '@/lib/months';

/** This month and the ones after it. */
export function trackingForecastMonths(
  { today }: ReportData,
  { monthsFromToday = DEFAULT_FORECAST_MONTHS }: BalanceForecastMeta,
): Period {
  const start = monthOf(today);
  return { start, end: addMonths(start, Math.max(1, monthsFromToday) - 1) };
}

/**
 * Carries the money on the budget forward with what each month plans to keep,
 * whatever the filters are. `budgets` are those of `trackingForecastMonths`, as
 * far as they exist. From projectTrackingBudgetForecast in Actual's
 * packages/loot-core/src/server/forecast/forecast-tracking-budget.ts.
 */
export function trackingForecastReport(
  data: ReportData,
  meta: BalanceForecastMeta,
  budgets: readonly BudgetMonth[],
): BalanceForecastReport {
  const kept = new Map(
    budgets.map(budget => [
      budget.month,
      budget.type === 'tracking' ? budget.projectedSavings : 0,
    ]),
  );
  let balance = sum(
    data.transactions
      .filter(row => isOnBudget(row, data))
      .map(({ amount }) => amount),
  );
  const { start, end } = trackingForecastMonths(data, meta);
  const points = monthsFrom(start, end).map(month => {
    balance += kept.get(month) ?? 0;
    return { date: monthEnd(month), balance, payments: [] };
  });
  return {
    points,
    lowest: lowestPoint(points, data.today),
    balance,
    usualSpendingPerDay: 0,
  };
}
