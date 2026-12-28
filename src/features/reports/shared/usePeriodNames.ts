import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { TFunction } from 'i18next';

import { useMonthName } from './useMonthName';

import {
  resolveTimeFrame,
  type TimeFrame,
  type TimeFrameMode,
  useDates,
} from '@/data';
import { formatDay } from '@/lib/dates';
import { isMonth, monthsBetween } from '@/lib/months';

/** How many months a period has that ends now. */
const lengths = [1, 3, 6, 12] as const;
type Length = (typeof lengths)[number];
type NamedMode = Exclude<TimeFrameMode, 'sliding-window' | 'static'>;
export type PeriodChoiceId = `${Length}` | NamedMode;

type PeriodName = {
  id: PeriodChoiceId;
  label: string;
  /** The same words in the middle of a sentence. */
  inSentence: string;
};

function periodNames(t: TFunction): PeriodName[] {
  return [
    { id: '1', label: t('1 month'), inSentence: t('1 month') },
    { id: '3', label: t('3 months'), inSentence: t('3 months') },
    { id: '6', label: t('6 months'), inSentence: t('6 months') },
    { id: '12', label: t('1 year'), inSentence: t('1 year') },
    {
      id: 'yearToDate',
      label: t('Year to date'),
      inSentence: t('year to date'),
    },
    { id: 'lastMonth', label: t('Last month'), inSentence: t('last month') },
    { id: 'lastYear', label: t('Last year'), inSentence: t('last year') },
    {
      id: 'priorYearToDate',
      label: t('Prior year to date'),
      inSentence: t('prior year to date'),
    },
    {
      id: 'currentQuarter',
      label: t('Current quarter'),
      inSentence: t('current quarter'),
    },
    {
      id: 'previousQuarter',
      label: t('Previous quarter'),
      inSentence: t('previous quarter'),
    },
    { id: 'full', label: t('All time'), inSentence: t('all time') },
  ];
}

const DEFAULT_LENGTH = 6;

/** How many months a live period has, or `null` for one with days or a name. */
function lengthOf(timeFrame: TimeFrame | undefined): number | null {
  if (!timeFrame) return DEFAULT_LENGTH;
  const { mode, start, end } = timeFrame;
  return mode === 'sliding-window' && isMonth(start) && isMonth(end)
    ? monthsBetween(start, end) + 1
    : null;
}

export function choiceOf(
  timeFrame: TimeFrame | undefined,
): PeriodChoiceId | null {
  const length = lengthOf(timeFrame);
  if (length !== null) {
    const known = lengths.find(value => value === length);
    return known === undefined ? null : `${known}`;
  }
  const mode = timeFrame?.mode;
  return mode === undefined || mode === 'sliding-window' || mode === 'static'
    ? null
    : mode;
}

/** Two months or two days in as few words as they need. */
export function useRangeName(): (start: string, end: string) => string {
  const { t } = useTranslation();
  const monthName = useMonthName();
  return useMemo(() => {
    const nameOf = (date: string) =>
      isMonth(date) ? monthName(date, 'short') : formatDay(date, 'MMM d');
    return (start, end) =>
      start === end
        ? nameOf(start)
        : t('{{start}} to {{end}}', { start: nameOf(start), end: nameOf(end) });
  }, [t, monthName]);
}

/** The periods to choose from, and the words for the one a report has. */
export function usePeriodNames() {
  const { t } = useTranslation();
  const rangeName = useRangeName();
  const { today } = useDates();
  return useMemo(() => {
    const names = periodNames(t);
    const describe = (
      timeFrame: TimeFrame | undefined,
      form: 'label' | 'inSentence' = 'label',
    ): string => {
      const name = names.find(({ id }) => id === choiceOf(timeFrame));
      if (name) return name[form];
      const count = lengthOf(timeFrame);
      if (count !== null) {
        return t('{{count}} months', {
          count,
          defaultValue_one: '{{count}} month',
        });
      }
      if (!timeFrame) return '';
      // A window of days slides with today, so its saved days are old.
      const { start, end } = resolveTimeFrame(timeFrame, { today });
      return rangeName(start, end);
    };
    return { choices: names, describe };
  }, [t, rangeName, today]);
}
