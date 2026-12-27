import { useCallback } from 'react';

import { useDates } from '@/data';
import { daysBetween } from '@/lib/dates';

/** Beyond this many days the same day and month could be mistaken for a nearer one. */
const CLEAR_WITHOUT_YEAR = 330;

/** `Jan 4`, also for next January. The year is there when the date is far. */
export function useNearDayText(): (day: string) => string {
  const { today, format } = useDates();
  return useCallback(
    day => {
      const isNear = Math.abs(daysBetween(today, day)) < CLEAR_WITHOUT_YEAR;
      return format(day, isNear ? 'MMM d' : 'MMM d, yyyy');
    },
    [today, format],
  );
}
