import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  type IntervalUnit,
  joinInterval,
  SHORTEST,
  splitInterval,
} from './syncInterval';

import { Inline, NumberField, Select, Stack, Text } from '@/design-system';

type CustomIntervalProps = {
  minutes: number;
  onChange: (minutes: number) => void;
};

export function CustomInterval({ minutes, onChange }: CustomIntervalProps) {
  const { t } = useTranslation();
  const [interval, setInterval] = useState(() => splitInterval(minutes));
  const isTooShort = joinInterval(interval.count, interval.unit) < SHORTEST;
  const units: { id: IntervalUnit; label: string }[] = [
    { id: 'minute', label: t('Minutes') },
    { id: 'hour', label: t('Hours') },
    { id: 'day', label: t('Days') },
    { id: 'week', label: t('Weeks') },
  ];
  const change = (next: typeof interval) => {
    setInterval(next);
    const total = joinInterval(next.count, next.unit);
    if (total >= SHORTEST) onChange(total);
  };
  return (
    <Stack gap={8}>
      <Inline gap={8} layout="equal" align="start">
        <NumberField
          label={t('Every')}
          value={interval.count}
          min={1}
          max={999}
          onChange={count => change({ ...interval, count: count ?? 1 })}
        />
        <Select
          label={t('Unit')}
          value={interval.unit}
          options={units}
          onChange={unit => change({ ...interval, unit })}
        />
      </Inline>
      {isTooShort && (
        <Text size="small" tone="negative">
          {t('The shortest is every 15 minutes.')}
        </Text>
      )}
    </Stack>
  );
}
