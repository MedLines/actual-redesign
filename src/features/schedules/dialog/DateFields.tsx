import { useTranslation } from 'react-i18next';

import { CustomRepeatFields } from './CustomRepeatFields';
import { NextDates } from './NextDates';
import {
  changeRepeats,
  repeatPresets,
  type Repeats,
  startingDay,
  toRecurrence,
} from './scheduleDates';
import type { ScheduleFieldsProps } from './ScheduleFields';

import { DateField, Grid, Inline, Select, Text } from '@/design-system';

export function DateFields({ form, problems, onChange }: ScheduleFieldsProps) {
  const { t } = useTranslation();
  const labels: Record<Repeats, string> = {
    once: t('Once'),
    weekly: t('Weekly'),
    'every-2-weeks': t('Every 2 weeks'),
    monthly: t('Monthly'),
    'every-2-months': t('Every 2 months'),
    'every-3-months': t('Every 3 months'),
    yearly: t('Yearly'),
    custom: t('Custom'),
  };
  const isOnce = form.repeats === 'once';
  const isCustom = form.repeats === 'custom';
  const recurrence = toRecurrence(form);

  const dateLabel = () => {
    if (isOnce) return t('Date');
    return isCustom ? t('Starts') : t('Next date');
  };
  // The only day of the month follows the date while it is still the same day.
  const changeDate = (date: string) => {
    const [day, ...others] = form.custom.days;
    const isSameDay =
      others.length === 0 &&
      day?.type === 'day' &&
      form.date !== null &&
      day.value === startingDay(form.date).value;
    onChange(
      isCustom && isSameDay
        ? { date, custom: { ...form.custom, days: [startingDay(date)] } }
        : { date },
    );
  };

  return (
    <>
      <Grid columns={2} phoneColumns={2}>
        <DateField
          label={dateLabel()}
          value={form.date}
          error={problems.date}
          onChange={changeDate}
        />
        <Select
          label={t('Repeats')}
          value={form.repeats}
          options={(['once', ...repeatPresets, 'custom'] as const).map(id => ({
            id,
            label: labels[id],
          }))}
          onChange={repeats => onChange(changeRepeats(form, repeats))}
        />
      </Grid>
      {isCustom && (
        <CustomRepeatFields
          value={form.custom}
          date={form.date}
          problems={problems}
          onChange={custom => onChange({ custom })}
        />
      )}
      {!isOnce && (
        <>
          <Grid columns={2} phoneColumns={2}>
            <Inline>
              <Text weight="medium">{t('On a weekend')}</Text>
            </Inline>
            <Select
              label={t('On a weekend')}
              isLabelHidden
              value={form.weekend}
              options={[
                { id: 'keep', label: t('Keep the date') },
                { id: 'before', label: t('Move to Friday') },
                { id: 'after', label: t('Move to Monday') },
              ]}
              onChange={weekend => onChange({ weekend })}
            />
          </Grid>
          {recurrence && <NextDates recurrence={recurrence} />}
        </>
      )}
    </>
  );
}
