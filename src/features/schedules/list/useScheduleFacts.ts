import { useTranslation } from 'react-i18next';

import type { ScheduleRowData } from './scheduleRows';

import { useCategoryGroups, useDates, useMoney } from '@/data';
import type { Fact } from '@/design-system';

/** What a schedule says about itself, in names and values. */
export function useScheduleFacts(): (row: ScheduleRowData) => Fact[] {
  const { t } = useTranslation();
  const { format } = useDates();
  const money = useMoney();
  const { data: groups = [] } = useCategoryGroups();

  const amountText = ({ schedule }: ScheduleRowData) => {
    const { amount, amountOp } = schedule;
    if (typeof amount !== 'number') {
      const [from = 0, to = 0] = [amount.num1, amount.num2]
        .map(Math.abs)
        .sort((a, b) => a - b);
      return t('{{from}} to {{to}}', {
        from: money.format(from),
        to: money.format(to),
      });
    }
    return amountOp === 'isapprox' ? t('About this much') : null;
  };
  const weekendText = ({ schedule: { date } }: ScheduleRowData) => {
    if (typeof date === 'string' || !date.skipWeekend) return null;
    return date.weekendSolveMode === 'before'
      ? t('Friday before')
      : t('Monday after');
  };
  const endText = ({ schedule: { date } }: ScheduleRowData) => {
    if (typeof date === 'string') return null;
    switch (date.endMode) {
      case 'after_n_occurrences':
        return t('After {{count}} times', {
          count: date.endOccurrences ?? 1,
          defaultValue_one: 'After {{count}} time',
        });
      case 'on_date':
        return date.endDate ? format(date.endDate, 'MMMM d, yyyy') : null;
      default:
        return null;
    }
  };

  return row => {
    const category = groups
      .flatMap(group => group.categories)
      .find(({ id }) => id === row.category);
    const facts: [string, string, string | number | null][] = [
      ['payee', t('Payee'), row.payeeName],
      ['amount', t('Amount'), amountText(row)],
      [
        'date',
        row.status === 'completed' ? t('Last date') : t('Next date'),
        format(row.date, 'EEEE, MMMM d'),
      ],
      ['repeats', t('Repeats'), row.repeats],
      ['weekend', t('On a weekend'), weekendText(row)],
      ['ends', t('Ends'), endText(row)],
      ['account', t('Account'), row.accountName],
      [
        'category',
        t('Category'),
        row.transferAccount ? null : (category?.name ?? t('No category')),
      ],
      ['left', t('Left after'), row.balanceAfter],
    ];
    return facts.flatMap(([id, label, value]) =>
      value === null || value === '' ? [] : [{ id, label, value }],
    );
  };
}
