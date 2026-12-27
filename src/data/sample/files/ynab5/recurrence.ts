import type { RecurConfig, RecurPattern } from '../../../types';

import type { Ynab5ScheduledTransaction } from './types';

import { addDays } from '@/lib/dates';

const steps: Record<string, Pick<RecurConfig, 'frequency' | 'interval'>> = {
  daily: { frequency: 'daily' },
  weekly: { frequency: 'weekly' },
  everyOtherWeek: { frequency: 'weekly', interval: 2 },
  every4Weeks: { frequency: 'weekly', interval: 4 },
  twiceAMonth: { frequency: 'monthly' },
  monthly: { frequency: 'monthly' },
  everyOtherMonth: { frequency: 'monthly', interval: 2 },
  every3Months: { frequency: 'monthly', interval: 3 },
  every4Months: { frequency: 'monthly', interval: 4 },
  twiceAYear: { frequency: 'monthly', interval: 6 },
  yearly: { frequency: 'yearly' },
  everyOtherYear: { frequency: 'yearly', interval: 2 },
};

/** The 31st means the last day, also in months that are shorter. */
function onDayOf(date: string): RecurPattern {
  const day = Number(date.slice(8, 10));
  return { type: 'day', value: day === 31 ? -1 : day };
}

/**
 * When a scheduled transaction comes back, or `null` for a frequency that is
 * not known. Follows getScheduleDateValue in Actual's
 * packages/loot-core/src/server/importers/ynab5.ts.
 */
export function recurrenceOf({
  frequency,
  date_first: start,
  date_next,
}: Ynab5ScheduledTransaction): string | RecurConfig | null {
  if (frequency === 'never') return date_next;
  const step = steps[frequency];
  if (!step) return null;
  const first = onDayOf(start);
  const patterns =
    frequency === 'twiceAMonth'
      ? [first, onDayOf(addDays(start, 15))]
      : step.frequency === 'monthly' && first.value === -1
        ? [first]
        : [];
  return {
    ...step,
    patterns,
    start,
    skipWeekend: false,
    weekendSolveMode: 'after',
    endMode: 'never',
  };
}
