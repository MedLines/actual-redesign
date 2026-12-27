import { useTranslation } from 'react-i18next';

import { RepeatDays } from './RepeatDays';
import { type CustomRepeat, startingDay } from './scheduleDates';
import type { ScheduleProblems } from './useScheduleProblems';

import type { RecurFrequency } from '@/data';
import {
  DateField,
  FieldLine,
  FieldPanel,
  NumberField,
  Select,
} from '@/design-system';
import { addMonthsToDay } from '@/lib/dates';

type CustomRepeatFieldsProps = {
  value: CustomRepeat;
  /** The day it starts. */
  date: string | null;
  problems: ScheduleProblems;
  onChange: (value: CustomRepeat) => void;
};

export function CustomRepeatFields({
  value,
  date,
  problems,
  onChange,
}: CustomRepeatFieldsProps) {
  const { t } = useTranslation();
  const { interval, frequency, days, ends, times, endDate } = value;
  const count = interval ?? 1;
  const units: Record<RecurFrequency, string> = {
    daily: t('days', { count, defaultValue_one: 'day' }),
    weekly: t('weeks', { count, defaultValue_one: 'week' }),
    monthly: t('months', { count, defaultValue_one: 'month' }),
    yearly: t('years', { count, defaultValue_one: 'year' }),
  };
  const change = (changes: Partial<CustomRepeat>) =>
    onChange({ ...value, ...changes });
  const changeFrequency = (next: RecurFrequency) =>
    change({
      frequency: next,
      days:
        next === 'monthly' && days.length === 0 && date
          ? [startingDay(date)]
          : days,
    });

  return (
    <FieldPanel label={t('Custom')}>
      <FieldLine label={t('Every')}>
        <NumberField
          label={t('Every')}
          isLabelHidden
          min={1}
          max={999}
          value={interval}
          onChange={next => change({ interval: next })}
        />
        <Select
          label={t('Unit')}
          isLabelHidden
          value={frequency}
          options={(['daily', 'weekly', 'monthly', 'yearly'] as const).map(
            id => ({ id, label: units[id] }),
          )}
          onChange={changeFrequency}
        />
      </FieldLine>
      {frequency === 'monthly' && (
        <RepeatDays days={days} onChange={next => change({ days: next })} />
      )}
      <FieldLine label={t('Ends')}>
        <Select
          label={t('Ends')}
          isLabelHidden
          value={ends}
          options={[
            { id: 'never', label: t('never') },
            { id: 'after_n_occurrences', label: t('after') },
            { id: 'on_date', label: t('on a date') },
          ]}
          onChange={next =>
            change({
              ends: next,
              endDate:
                endDate ?? (date === null ? null : addMonthsToDay(date, 12)),
            })
          }
        />
        {ends === 'after_n_occurrences' && (
          <NumberField
            label={t('How many times')}
            isLabelHidden
            min={1}
            max={999}
            unit={t('times')}
            value={times}
            error={problems.times}
            onChange={next => change({ times: next })}
          />
        )}
        {ends === 'on_date' && (
          <DateField
            label={t('Last day')}
            isLabelHidden
            value={endDate}
            error={problems.endDate}
            onChange={next => change({ endDate: next })}
          />
        )}
      </FieldLine>
    </FieldPanel>
  );
}
