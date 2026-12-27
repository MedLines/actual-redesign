import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { type TFunction } from 'i18next';

import type { RecurConfig, RecurFrequency, RecurPattern } from '@/data';
import { formatDay } from '@/lib/dates';

const weekdaysInOrder = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'] as const;

/** `1st`, `2nd`, in the language of the app. */
export function ordinal(number: number): string {
  return formatDay(`2026-01-${String(number).padStart(2, '0')}`, 'do');
}

export function weekdayName(type: Exclude<RecurPattern['type'], 'day'>) {
  // 2026-02-01 is a Sunday.
  const day = weekdaysInOrder.indexOf(type) + 1;
  return formatDay(`2026-02-0${day}`, 'EEEE');
}

function describePace(
  frequency: RecurFrequency,
  count: number,
  t: TFunction,
): string {
  switch (frequency) {
    case 'daily':
      return t('Every {{count}} days', {
        count,
        defaultValue_one: 'Every day',
      });
    case 'weekly':
      return t('Every {{count}} weeks', {
        count,
        defaultValue_one: 'Weekly',
      });
    case 'monthly':
      return t('Every {{count}} months', {
        count,
        defaultValue_one: 'Monthly',
      });
    case 'yearly':
      return t('Every {{count}} years', {
        count,
        defaultValue_one: 'Yearly',
      });
  }
}

function describeDays(
  days: readonly RecurPattern[],
  language: string,
  t: TFunction,
): string {
  const list = new Intl.ListFormat(language);
  const [first] = days;
  const isSameWeekday =
    days.length > 1 && days.every(({ type }) => type === first?.type);
  if (!first || first.type === 'day' || !isSameWeekday) {
    return list.format(days.map(day => describeDay(day, t)));
  }
  return t('{{which}} {{weekday}}', {
    which: list.format(
      days.map(({ value }) => (value === -1 ? t('last') : ordinal(value))),
    ),
    weekday: weekdayName(first.type),
  });
}

function describeDay({ type, value }: RecurPattern, t: TFunction): string {
  if (type === 'day') {
    return value === -1 ? t('last day') : ordinal(value);
  }
  const weekday = weekdayName(type);
  return value === -1
    ? t('last {{weekday}}', { weekday })
    : t('{{which}} {{weekday}}', { which: ordinal(value), weekday });
}

/** Whether the days only repeat what the first date already says. */
export function hasOwnDays({ frequency, start, patterns }: RecurConfig) {
  if (frequency !== 'monthly' || !patterns || patterns.length === 0) {
    return false;
  }
  const [first] = patterns;
  return !(
    patterns.length === 1 &&
    first?.type === 'day' &&
    first.value === Number(start.slice(8))
  );
}

/** Says in a few words how often something comes back. */
export function useRepeatText(): (date: string | RecurConfig) => string {
  const { t, i18n } = useTranslation();
  return useCallback(
    date => {
      if (typeof date === 'string') return t('Once');
      const pace = describePace(date.frequency, date.interval ?? 1, t);
      if (!hasOwnDays(date)) return pace;
      const days = describeDays(date.patterns ?? [], i18n.language, t);
      return t('{{pace}} on the {{days}}', { pace, days });
    },
    [t, i18n.language],
  );
}
