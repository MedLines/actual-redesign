import { useCallback } from 'react';

import { useDates } from '@/data';
import { formatMonth, yearOf } from '@/lib/months';

type MonthStyle = 'long' | 'short' | 'letter';

const patterns = { long: 'MMMM', short: 'MMM', letter: 'MMMMM' } as const;

/** Names a month, with its year when that is not this one. */
export function useMonthName(): (month: string, style?: MonthStyle) => string {
  const { today } = useDates();
  return useCallback(
    (month, style = 'long') => {
      const isThisYear = yearOf(month) === yearOf(today);
      return formatMonth(
        month,
        isThisYear || style === 'letter'
          ? patterns[style]
          : `${patterns[style]} yyyy`,
      );
    },
    [today],
  );
}
