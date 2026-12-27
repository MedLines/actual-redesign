import { byCategory } from './purchases';
import type { MonthSpending } from './useMonthSpending';

import { formatDay } from '@/lib/dates';
import { daysInMonth, monthOf, previousMonth } from '@/lib/months';

export type CategorySpending = {
  id: string;
  name: string;
  spent: number;
  /** Up to the same day of the month before. */
  before: number;
};

export type BiggestCategories = {
  /** Every category with spending, the biggest first. */
  categories: CategorySpending[];
  /** How far the month before is counted, or `null` when it has no spending. */
  comparedUntilDay: number | null;
};

export function biggestCategories({
  month,
  isCurrentMonth,
  daysPassed,
  categories,
  purchases,
}: MonthSpending): BiggestCategories {
  const monthBefore = previousMonth(month);
  const lastDay = isCurrentMonth
    ? Math.min(daysPassed, daysInMonth(monthBefore))
    : daysInMonth(monthBefore);
  const before = byCategory(
    purchases.filter(
      ({ day }) =>
        monthOf(day) === monthBefore && Number(formatDay(day, 'd')) <= lastDay,
    ),
  );
  return {
    categories: categories
      .filter(({ spent }) => spent !== 0)
      .map(({ id, name, spent }) => ({
        id,
        name,
        spent: 0 - spent,
        before: before.get(id) ?? 0,
      }))
      .sort((a, b) => b.spent - a.spent),
    comparedUntilDay: before.size > 0 ? lastDay : null,
  };
}

/** The biggest ones that fit. Money that came back stays in sight as the last. */
export function biggestThatFit(
  categories: readonly CategorySpending[],
  count: number,
): CategorySpending[] {
  const last = categories.at(-1);
  if (categories.length <= count || !last || last.spent >= 0) {
    return categories.slice(0, count);
  }
  return [...categories.slice(0, count - 1), last];
}
