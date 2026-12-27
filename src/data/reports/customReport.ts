import type { BudgetMonth, NewCustomReport } from '../types';

import { daysOfInterval, intervalOf, intervalsIn } from './intervals';
import { amountsOf, hasAmounts, type ReportAmounts } from './reportAmounts';
import type { ReportData } from './reportData';
import { resolveReportDates } from './reportDates';
import {
  budgetEntries,
  type ReportEntry,
  type ReportGroupings,
  transactionEntries,
} from './reportEntries';
import { createGrouping, type ReportRowHead } from './reportRows';
import { isWithin, type Period } from './timeFrame';
import { usedRange } from './trimIntervals';

import { groupBy } from '@/lib/collections';
import { sum } from '@/lib/money';
import { monthOf } from '@/lib/months';

export type CustomReportRow = ReportRowHead &
  ReportAmounts & {
    /** One for each interval of the report. */
    intervals: ReportAmounts[];
    /** The rows inside a group, when the report groups by category and group. */
    categories?: CustomReportRow[];
  };

export type CustomReportInterval = ReportAmounts &
  Period & {
    /** A day, the first day of a week, a month, a quarter's first month, a year. */
    interval: string;
  };

export type CustomReportResult = Period & {
  /** Empty when the report groups by interval. */
  rows: CustomReportRow[];
  intervals: CustomReportInterval[];
  total: ReportAmounts;
};

function customReportDates(
  { today, firstDayOfWeek, transactions }: ReportData,
  report: NewCustomReport,
): Period {
  return resolveReportDates(report, {
    today,
    firstDayOfWeek,
    earliestTransaction: transactions[0]?.date ?? null,
    latestTransaction: transactions.at(-1)?.date ?? null,
  });
}

function compareRows(
  sortBy: NewCustomReport['sortBy'],
): (a: CustomReportRow, b: CustomReportRow) => number {
  switch (sortBy) {
    case 'asc':
      return (a, b) => a.value - b.value;
    case 'desc':
      return (a, b) => b.value - a.value;
    case 'name':
      return (a, b) => (a.name ?? '').localeCompare(b.name ?? '');
    case 'budget':
      return () => 0;
  }
}

type Table = {
  report: NewCustomReport;
  /** The intervals of the report, and the one that a day is in. */
  names: readonly string[];
  nameOf: (day: string) => string;
};

function totalOf(
  entries: readonly ReportEntry[],
  { report }: Table,
): ReportAmounts {
  return amountsOf(
    entries.map(({ amount }) => amount),
    report.balanceType,
  );
}

function totalsByInterval(
  entries: readonly ReportEntry[],
  table: Table,
): ReportAmounts[] {
  const groups = groupBy(entries, ({ date }) => table.nameOf(date));
  return table.names.map(name => totalOf(groups.get(name) ?? [], table));
}

/** `known` are the rows that may be there without any money. */
function buildRows(
  entries: readonly ReportEntry[],
  headOf: (entry: ReportEntry) => ReportRowHead | null,
  known: readonly ReportRowHead[],
  table: Table,
): CustomReportRow[] {
  const { showEmpty, balanceType, sortBy } = table.report;
  const heads = new Map(known.map(head => [head.id, head]));
  for (const entry of entries) {
    const head = headOf(entry);
    if (head && !heads.has(head.id)) heads.set(head.id, head);
  }
  const byRow = groupBy(entries, entry => headOf(entry)?.id);
  return [...heads.values()]
    .map((head): CustomReportRow => {
      const ofRow = byRow.get(head.id) ?? [];
      return {
        ...head,
        ...totalOf(ofRow, table),
        intervals: totalsByInterval(ofRow, table),
      };
    })
    .filter(row => showEmpty || hasAmounts(row, balanceType))
    .sort(compareRows(sortBy));
}

/** Puts the rows of the categories inside those of their groups. */
function withCategories(
  groups: readonly CustomReportRow[],
  entries: readonly ReportEntry[],
  { rows, categories }: ReportGroupings,
  table: Table,
): CustomReportRow[] {
  const byGroup = groupBy(entries, ({ row }) => row.id);
  const isIn = (group: CustomReportRow, { id, kind }: ReportRowHead) =>
    kind === 'category'
      ? rows.rowOfCategory?.(id)?.id === group.id
      : group.kind === 'other-money';
  return groups.map(group => ({
    ...group,
    categories: buildRows(
      byGroup.get(group.id) ?? [],
      ({ category }) => category,
      categories.allRows.filter(category => isIn(group, category)),
      table,
    ),
  }));
}

function groupingsOf(
  report: NewCustomReport,
  data: ReportData,
): ReportGroupings {
  const categories = createGrouping('Category', report, data);
  const { groupBy: by } = report;
  const isByCategory = by === 'Interval' || by === 'Category';
  return {
    categories,
    rows: isByCategory ? categories : createGrouping(by, report, data),
  };
}

function trimRow(
  row: CustomReportRow,
  from: number,
  to: number,
): CustomReportRow {
  const { categories } = row;
  return {
    ...row,
    intervals: row.intervals.slice(from, to),
    ...(categories && {
      categories: categories.map(category => trimRow(category, from, to)),
    }),
  };
}

/** Follows Actual's reports/spreadsheets/custom-spreadsheet.ts. */
export function customReport(
  data: ReportData,
  report: NewCustomReport,
  budgets: readonly BudgetMonth[],
): CustomReportResult {
  const { interval, groupBy: by } = report;
  const { firstDayOfWeek } = data;
  const period = customReportDates(data, report);
  const table: Table = {
    report,
    names: intervalsIn(period, interval, firstDayOfWeek),
    nameOf: day => intervalOf(day, interval, firstDayOfWeek),
  };
  const groupings = groupingsOf(report, data);
  const entries = (
    report.balanceType === 'Budgeted'
      ? budgetEntries(data, report, groupings, budgets)
      : transactionEntries(data, report, groupings)
  ).filter(entry => isWithin(entry, period));

  const known = groupings.rows.allRows;
  const flatRows = buildRows(entries, ({ row }) => row, known, table);
  const rows =
    by === 'CategoryGroup'
      ? withCategories(flatRows, entries, groupings, table)
      : flatRows;
  const totals = totalsByInterval(entries, table);
  const intervals = totals.map((amounts, index): CustomReportInterval => {
    const name = table.names[index] ?? '';
    const { start, end } = daysOfInterval(name, interval, firstDayOfWeek);
    return {
      interval: name,
      start: start < period.start ? period.start : start,
      end: end > period.end ? period.end : end,
      ...amounts,
    };
  });

  const [from, to] = report.trimIntervals
    ? usedRange([totals, ...rows.map(row => row.intervals)])
    : [0, totals.length];
  return {
    ...period,
    rows: by === 'Interval' ? [] : rows.map(row => trimRow(row, from, to)),
    intervals: intervals.slice(from, to),
    // A net type counts each interval by itself.
    total: {
      ...totalOf(entries, table),
      value: sum(totals.map(({ value }) => value)),
    },
  };
}

/** The months whose budgets the report needs. */
export function customReportMonths(
  data: ReportData,
  report: NewCustomReport,
): Period | null {
  if (report.balanceType !== 'Budgeted') return null;
  const { start, end } = customReportDates(data, report);
  return { start: monthOf(start), end: monthOf(end) };
}
