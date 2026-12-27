import { useTranslation } from 'react-i18next';

import { ordinal, weekdayName } from '../shared/useRepeatText';

import type { RepeatDay } from './scheduleDates';

import { type RecurPattern, useDates } from '@/data';
import { Button, FieldLine, IconButton, Select } from '@/design-system';

type RepeatDaysProps = {
  days: readonly RepeatDay[];
  onChange: (days: RepeatDay[]) => void;
};

const weekdayTypes = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'] as const;
/** A month never has more of one weekday. */
const MOST_WEEKDAYS = 5;

/** The days of the month: the 15th, the last Friday. */
export function RepeatDays({ days, onChange }: RepeatDaysProps) {
  const { t } = useTranslation();
  const { firstDayOfWeek } = useDates();
  const typeOptions = [
    { id: 'day' as const, label: t('day') },
    ...weekdayTypes.map((_, index) => {
      const id = weekdayTypes[(index + firstDayOfWeek) % 7] ?? 'SU';
      return { id, label: weekdayName(id) };
    }),
  ];
  const valueOptions = (type: RecurPattern['type']) => [
    ...Array.from(
      { length: type === 'day' ? 31 : MOST_WEEKDAYS },
      (_, index) => ({
        id: String(index + 1),
        label: ordinal(index + 1),
      }),
    ),
    { id: '-1', label: t('last') },
  ];
  const change = (day: RepeatDay) =>
    onChange(days.map(other => (other.id === day.id ? day : other)));

  return (
    <>
      {days.map(({ id, type, value }, index) => (
        <FieldLine
          key={id}
          label={index === 0 ? t('On the') : undefined}
          end={
            days.length > 1 && (
              <IconButton
                icon="close"
                label={t('Remove this day')}
                size="row"
                look="quiet"
                onPress={() => onChange(days.filter(day => day.id !== id))}
              />
            )
          }
        >
          <Select
            label={t('Which one')}
            isLabelHidden
            value={String(value)}
            options={valueOptions(type)}
            onChange={next => change({ id, type, value: Number(next) })}
          />
          <Select
            label={t('Kind of day')}
            isLabelHidden
            value={type}
            options={typeOptions}
            onChange={next =>
              change({
                id,
                type: next,
                value: next === 'day' ? value : Math.min(value, MOST_WEEKDAYS),
              })
            }
          />
        </FieldLine>
      ))}
      <FieldLine>
        <Button
          size="small"
          icon="plus"
          onPress={() =>
            onChange([
              ...days,
              { id: crypto.randomUUID(), type: 'day', value: -1 },
            ])
          }
        >
          {t('Day')}
        </Button>
      </FieldLine>
    </>
  );
}
