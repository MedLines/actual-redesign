import { useCallback } from 'react';

import { type Dates, useDates } from '@/data';
import { daysBetween } from '@/lib/dates';

/** Within half a year nobody asks which year it is. */
const CLEAR_WITHOUT_YEAR = 182;

const isClearWithoutYear = (day: string, { today }: Dates) =>
  day.slice(0, 4) === today.slice(0, 4) ||
  Math.abs(daysBetween(today, day)) < CLEAR_WITHOUT_YEAR;

/** `Dec 26`, with the year when it is far away. */
export function useDayText(): (day: string) => string {
  const dates = useDates();
  return useCallback(
    day =>
      dates.format(
        day,
        isClearWithoutYear(day, dates) ? 'MMM d' : 'MMM d, yyyy',
      ),
    [dates],
  );
}

/** For a column of dates, which has no room for a whole year: `Dec 26`, or `12/31/25` when it is far away. */
export function useDayCellText(): (day: string) => string {
  const dates = useDates();
  return useCallback(
    day =>
      isClearWithoutYear(day, dates)
        ? dates.format(day, 'MMM d')
        : dates.format(day).replace(/\d{4}/, year => year.slice(2)),
    [dates],
  );
}
