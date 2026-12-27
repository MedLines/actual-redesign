import type { CalendarMeta } from '../types';

import { filterTransactions, type ReportData } from './reportData';
import { resolveTimeFrame, toMonths } from './timeFrame';

import { groupBy } from '@/lib/collections';
import { daysFrom, weekEnd, weekStart } from '@/lib/dates';
import { sum } from '@/lib/money';
import { monthEnd, monthOf, monthsFrom, monthStart } from '@/lib/months';

export type CalendarDay = {
  day: string;
  /** Days of other months fill up the first and the last week, without amounts. */
  isInMonth: boolean;
  income: number;
  /** Zero or negative. */
  expenses: number;
  /** The share of the month's income, from 0 to 1. */
  incomeShare: number;
  /** The share of the month's expenses, from 0 to 1. */
  expensesShare: number;
};

export type CalendarMonth = {
  month: string;
  income: number;
  /** Zero or negative. */
  expenses: number;
  /** Whole weeks from the budget's first day of the week. */
  days: CalendarDay[];
};

export type CalendarReport = {
  months: CalendarMonth[];
  income: number;
  /** Zero or negative. */
  expenses: number;
};

/** Counts every account and transfers too, as Actual's calendar does. */
export function calendarReport(
  data: ReportData,
  meta: CalendarMeta,
): CalendarReport {
  const { today, transactions, firstDayOfWeek } = data;
  const { start, end } = toMonths(
    resolveTimeFrame(meta.timeFrame, {
      today,
      latestTransaction: transactions.at(-1)?.date,
    }),
  );
  const byDay = groupBy(filterTransactions(data, meta), ({ date }) => date);
  const amountsOf = (day: string) =>
    (byDay.get(day) ?? []).map(({ amount }) => amount);

  const months = monthsFrom(start, end).map((month): CalendarMonth => {
    const amounts = daysFrom(monthStart(month), monthEnd(month)).flatMap(
      amountsOf,
    );
    const income = sum(amounts.filter(amount => amount > 0));
    const expenses = sum(amounts.filter(amount => amount < 0));
    const days = daysFrom(
      weekStart(monthStart(month), firstDayOfWeek),
      weekEnd(monthEnd(month), firstDayOfWeek),
    ).map((day): CalendarDay => {
      const isInMonth = monthOf(day) === month;
      const ofDay = isInMonth ? amountsOf(day) : [];
      const dayIncome = sum(ofDay.filter(amount => amount > 0));
      const dayExpenses = sum(ofDay.filter(amount => amount < 0));
      return {
        day,
        isInMonth,
        income: dayIncome,
        expenses: dayExpenses,
        incomeShare: income === 0 ? 0 : dayIncome / income,
        expensesShare: dayExpenses === 0 ? 0 : dayExpenses / expenses,
      };
    });
    return { month, income, expenses, days };
  });

  return {
    months,
    income: sum(months.map(month => month.income)),
    expenses: sum(months.map(month => month.expenses)),
  };
}
