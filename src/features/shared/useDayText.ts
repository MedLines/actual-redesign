import { useCallback } from 'react';

import { useDates } from '@/data';
import { daysBetween } from '@/lib/dates';

/** Within half a year nobody asks which year it is. */
const CLEAR_WITHOUT_YEAR = 182;

/** `Dec 26`, with the year when it is far away. */
export function useDayText(): (day: string) => string {
  const { today, format } = useDates();
  return useCallback(
    day => {
      const isClear =
        day.slice(0, 4) === today.slice(0, 4) ||
        Math.abs(daysBetween(today, day)) < CLEAR_WITHOUT_YEAR;
      return format(day, isClear ? 'MMM d' : 'MMM d, yyyy');
    },
    [today, format],
  );
}
