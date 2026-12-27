import { useTranslation } from 'react-i18next';

import { transactionsBehind } from '../../shared/transactionsBehind';
import { useGroupLook } from '../../shared/useGroupLook';

import {
  type CustomReportResult,
  type CustomReportRow,
  defaultCustomReport,
  type NewCustomReport,
  type RuleCondition,
  type SpendingMeta,
  type SpendingReport,
  useCategoryGroups,
  useCustomReport,
  useDates,
} from '@/data';
import type { Hue } from '@/design-system';
import { sum } from '@/lib/money';
import { daysInMonth, monthEnd, monthOf, monthStart } from '@/lib/months';

export type SpendingSplit = 'group' | 'category';

export type SpendingPart = {
  id: string;
  label: string;
  hue: Hue;
  spent: number;
  comparedWith: number;
  /** The transactions behind both amounts. */
  href?: string;
  comparedHref?: string;
};

function reportFor(
  { conditions = [], conditionsOp = 'and' }: SpendingMeta,
  start: string,
  end: string,
): NewCustomReport {
  return {
    ...defaultCustomReport,
    conditions,
    conditionsOp,
    isDateStatic: true,
    startDate: start,
    endDate: end,
    balanceType: 'Net',
    interval: 'Daily',
  };
}

/** Adds up what a row spent in some months, each until the same day. */
function spentIn(
  row: CustomReportRow,
  { intervals }: CustomReportResult,
  months: readonly string[],
  lastDay: number,
): number {
  return -sum(
    intervals.flatMap(({ interval }, index) =>
      months.includes(monthOf(interval)) &&
      Number(interval.slice(8, 10)) <= lastDay
        ? [row.intervals[index]?.net ?? 0]
        : [],
    ),
  );
}

/** What was spent in each group or category, beside the month, the budget or the average it is compared with. */
export function useSpendingByPart(
  meta: SpendingMeta,
  report: SpendingReport | undefined,
  split: SpendingSplit,
): SpendingPart[] {
  const { t } = useTranslation();
  const { today } = useDates();
  const { data: groups = [] } = useCategoryGroups();
  const lookOf = useGroupLook();
  const month = report?.month ?? monthOf(today);
  const compared = report?.comparedMonths ?? [];
  const months = [...compared, month].toSorted();
  const { data: payments } = useCustomReport(
    reportFor(
      meta,
      monthStart(months[0] ?? month),
      monthEnd(months.at(-1) ?? month),
    ),
  );
  const { data: budget } = useCustomReport({
    ...reportFor(meta, monthStart(month), monthEnd(month)),
    balanceType: 'Budgeted',
    interval: 'Monthly',
  });
  if (!report || !payments || !budget) return [];

  const { day } = report.upToNow;
  // The 28th takes in the rest of the month, as in the report.
  const lastDay = day === 28 ? 31 : day;
  const shareOfBudget = day === 28 ? 1 : day / daysInMonth(month);
  const incomeIds = new Set(
    groups.flatMap(({ is_income: isIncome, categories }) =>
      isIncome ? categories.map(({ id }) => id) : [],
    ),
  );
  const groupOf = new Map(
    groups.flatMap(({ id, name, categories }) =>
      categories.map(category => [category.id, { id, name }]),
    ),
  );
  const budgeted = new Map(budget.rows.map(row => [row.id, row.value]));
  const budgetedIds = budget.rows
    .filter(({ id }) => !payments.rows.some(row => row.id === id))
    .map((row): CustomReportRow => ({ ...row, intervals: [] }));

  const parts = new Map<string, SpendingPart>();
  for (const row of [...payments.rows, ...budgetedIds]) {
    if (incomeIds.has(row.id)) continue;
    const group = groupOf.get(row.id);
    const isWhole = split === 'group' || !group;
    const id = isWhole ? (group?.id ?? 'none') : row.id;
    const condition: RuleCondition =
      isWhole && group
        ? { field: 'category_group', op: 'is', value: group.id }
        : { field: 'category', op: 'is', value: group ? row.id : null };
    const link = (start: string | undefined) =>
      start === undefined
        ? undefined
        : transactionsBehind({
            filters: meta,
            conditions: [condition],
            start,
          });
    const part = parts.get(id) ?? {
      id,
      label: (isWhole ? group?.name : row.name) ?? t('No category'),
      hue: lookOf(group?.id ?? null).hue,
      spent: 0,
      comparedWith: 0,
      href: link(month),
      comparedHref: link(compared.length === 1 ? compared[0] : undefined),
    };
    part.spent += spentIn(row, payments, [month], lastDay);
    part.comparedWith +=
      report.mode === 'budget'
        ? Math.round((budgeted.get(row.id) ?? 0) * shareOfBudget)
        : Math.round(
            spentIn(row, payments, compared, lastDay) /
              Math.max(1, compared.length),
          );
    parts.set(id, part);
  }
  return [...parts.values()]
    .filter(({ spent, comparedWith }) => spent !== 0 || comparedWith !== 0)
    .toSorted((a, b) => b.spent - a.spent || b.comparedWith - a.comparedWith);
}
