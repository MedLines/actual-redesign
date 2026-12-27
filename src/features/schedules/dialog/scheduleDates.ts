import { hasOwnDays } from '../shared/useRepeatText';

import type { RecurConfig, RecurFrequency, RecurPattern } from '@/data';

const presets = {
  weekly: { frequency: 'weekly', interval: 1 },
  'every-2-weeks': { frequency: 'weekly', interval: 2 },
  monthly: { frequency: 'monthly', interval: 1 },
  'every-2-months': { frequency: 'monthly', interval: 2 },
  'every-3-months': { frequency: 'monthly', interval: 3 },
  yearly: { frequency: 'yearly', interval: 1 },
} as const satisfies Record<
  string,
  { frequency: RecurFrequency; interval: number }
>;

type RepeatPreset = keyof typeof presets;
export type Repeats = 'once' | RepeatPreset | 'custom';

export const repeatPresets = [
  'weekly',
  'every-2-weeks',
  'monthly',
  'every-2-months',
  'every-3-months',
  'yearly',
] as const satisfies readonly RepeatPreset[];

/** A day of the month in the form. Two can be the same while they are chosen. */
export type RepeatDay = RecurPattern & { id: string };

export type CustomRepeat = {
  interval: number | null;
  frequency: RecurFrequency;
  /** Days of the month, for a monthly one. */
  days: RepeatDay[];
  ends: 'never' | 'after_n_occurrences' | 'on_date';
  times: number | null;
  endDate: string | null;
};

export type ScheduleDates = {
  /** The next date, or the first one of a custom recurrence. */
  date: string | null;
  repeats: Repeats;
  custom: CustomRepeat;
  weekend: 'keep' | 'before' | 'after';
  /**
   * The next date stands in the form, but the recurrence counts from its own
   * start. The start stays until another date is chosen.
   */
  start: { shownAs: string; day: string } | null;
};

function presetFor(config: RecurConfig): RepeatPreset | null {
  const { frequency, interval = 1, endMode = 'never' } = config;
  if (endMode !== 'never' || hasOwnDays(config)) return null;
  return (
    repeatPresets.find(
      id =>
        presets[id].frequency === frequency &&
        presets[id].interval === interval,
    ) ?? null
  );
}

export function startingDay(day: string): RepeatDay {
  return { id: 'starting-day', type: 'day', value: Number(day.slice(8)) };
}

function customFrom(config: RecurConfig): CustomRepeat {
  const { patterns = [], frequency, start } = config;
  const isMonthly = frequency === 'monthly';
  return {
    interval: config.interval ?? 1,
    frequency,
    days:
      isMonthly && patterns.length === 0
        ? [startingDay(start)]
        : patterns.map((pattern, index) => ({ ...pattern, id: `${index}` })),
    ends: config.endMode ?? 'never',
    times: config.endOccurrences ?? 6,
    endDate: config.endDate ?? null,
  };
}

/** Fills the form from a saved date or recurrence. */
export function datesFrom(
  date: string | RecurConfig,
  nextDate?: string,
): ScheduleDates {
  if (typeof date === 'string') {
    return {
      date,
      repeats: 'once',
      custom: customFrom({ frequency: 'monthly', start: date }),
      weekend: 'keep',
      start: null,
    };
  }
  const preset = presetFor(date);
  const shown = preset && nextDate ? nextDate : date.start;
  return {
    date: shown,
    repeats: preset ?? 'custom',
    custom: customFrom(date),
    weekend: date.skipWeekend ? (date.weekendSolveMode ?? 'after') : 'keep',
    start: shown === date.start ? null : { shownAs: shown, day: date.start },
  };
}

/** Custom begins as what was chosen before it. */
export function changeRepeats(
  dates: ScheduleDates,
  repeats: Repeats,
): ScheduleDates {
  if (repeats !== 'custom' || dates.repeats === 'custom') {
    return { ...dates, repeats };
  }
  const day = startOf(dates) ?? '';
  const chosen =
    dates.repeats === 'once' ? presets.monthly : presets[dates.repeats];
  return {
    ...dates,
    repeats,
    custom: {
      ...dates.custom,
      ...chosen,
      days: chosen.frequency === 'monthly' && day ? [startingDay(day)] : [],
    },
  };
}

function startOf({ date, start }: ScheduleDates): string | null {
  return start && start.shownAs === date ? start.day : date;
}

/** What the form says so far, or `null` while it does not make sense. */
export function toRecurrence(
  dates: ScheduleDates,
): string | RecurConfig | null {
  const { repeats, custom, weekend } = dates;
  const start = startOf(dates);
  if (!start) return null;
  if (repeats === 'once') return start;
  const onWeekend: Partial<RecurConfig> = {
    skipWeekend: weekend !== 'keep',
    weekendSolveMode: weekend === 'before' ? 'before' : 'after',
  };
  if (repeats !== 'custom') return { ...presets[repeats], ...onWeekend, start };
  if (custom.ends === 'on_date' && (custom.endDate ?? '') < start) return null;
  return {
    frequency: custom.frequency,
    interval: custom.interval ?? 1,
    patterns:
      custom.frequency === 'monthly'
        ? custom.days.map(({ type, value }) => ({ type, value }))
        : [],
    ...onWeekend,
    start,
    endMode: custom.ends,
    ...(custom.ends === 'after_n_occurrences' && {
      endOccurrences: custom.times ?? 1,
    }),
    ...(custom.ends === 'on_date' &&
      custom.endDate && { endDate: custom.endDate }),
  };
}
