import { useTranslation } from 'react-i18next';

import { useTransactions } from '@/data';
import type { Fact } from '@/design-system';
import {
  formatMonth,
  monthEnd,
  monthStart,
  previousMonth,
  yearOf,
} from '@/lib/months';

/** What a category received in the month before and in the whole year. */
export function useIncomeFacts(categoryId: string, month: string): Fact[] {
  const { t } = useTranslation();
  const before = previousMonth(month);
  const year = yearOf(month);
  const isThisCategory = {
    scope: 'on-budget',
    conditions: [{ field: 'category', op: 'is', value: categoryId }],
  } as const;
  const conditions = [...isThisCategory.conditions];
  const { data: lastMonth } = useTransactions({
    ...isThisCategory,
    conditions,
    start: monthStart(before),
    end: monthEnd(before),
  });
  const { data: wholeYear } = useTransactions({
    ...isThisCategory,
    conditions,
    start: `${year}-01-01`,
    end: `${year}-12-31`,
  });
  return [
    {
      id: 'before',
      label: formatMonth(before, 'MMMM'),
      value: lastMonth?.total ?? 0,
    },
    {
      id: 'year',
      label: t('In {{year}}', { year }),
      value: wholeYear?.total ?? 0,
    },
  ];
}
