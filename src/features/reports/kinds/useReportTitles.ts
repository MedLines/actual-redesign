import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useMonthName } from '../shared/useMonthName';

import { kindOf } from './reportKinds';
import type { ReportWidget } from './reportKinds';

import { type SpendingMeta, useDates } from '@/data';
import { monthOf, previousMonth } from '@/lib/months';
import type { ReportKind } from '@/navigation';

/** What a report is called: the name someone gave it, or what it shows. */
export function useReportTitles() {
  const { t } = useTranslation();
  const { today } = useDates();
  const monthName = useMonthName();

  const kindTitles = useMemo(
    (): Record<ReportKind, string> => ({
      'cash-flow': t('Cash flow'),
      spending: t('This month and last'),
      'age-of-money': t('Age of money'),
      'balance-forecast': t('What is coming'),
      'budget-analysis': t('Budgeted and spent'),
      sankey: t('Where each dollar goes'),
      crossover: t('When work is optional'),
      'monte-carlo': t('Will it last?'),
      'net-worth': t('Net worth'),
      calendar: t('Calendar'),
      summary: t('One number'),
      markdown: t('Note'),
    }),
    [t],
  );

  /** What the chart or the method is called, for who looks for that. */
  const kindTerms = useMemo(
    (): Partial<Record<ReportKind, string>> => ({
      sankey: t('Sankey'),
      crossover: t('Crossover point'),
      'monte-carlo': t('Monte Carlo'),
      'balance-forecast': t('Forecast'),
    }),
    [t],
  );

  const spendingTitle = useCallback(
    ({ mode = 'single-month', isLive, compare, compareTo }: SpendingMeta) => {
      const thisMonth = monthOf(today);
      const month = isLive ? thisMonth : (compare ?? thisMonth);
      const values = { month: monthName(month) };
      if (mode === 'budget') return t('{{month}} and its budget', values);
      if (mode === 'average') return t('{{month}} and the average', values);
      const other = isLive
        ? previousMonth(month)
        : (compareTo ?? previousMonth(month));
      return month === thisMonth && other === previousMonth(month)
        ? kindTitles.spending
        : t('{{month}} and {{other}}', { ...values, other: monthName(other) });
    },
    [t, today, monthName, kindTitles],
  );

  /** What it shows, without the name someone gave it. */
  const plainTitleOf = useCallback(
    (widget: Pick<ReportWidget, 'type' | 'meta'>) =>
      widget.type === 'spending-card'
        ? spendingTitle((widget.meta as SpendingMeta | null) ?? {})
        : kindTitles[kindOf(widget as ReportWidget)],
    [kindTitles, spendingTitle],
  );

  const titleOf = useCallback(
    (widget: Pick<ReportWidget, 'type' | 'meta'>) =>
      (widget.meta && 'name' in widget.meta && widget.meta.name) ||
      plainTitleOf(widget),
    [plainTitleOf],
  );

  return { kindTitles, kindTerms, titleOf, plainTitleOf };
}
