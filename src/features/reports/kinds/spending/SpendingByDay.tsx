import { useTranslation } from 'react-i18next';

import { useSpendingNames } from './useSpendingNames';

import { type SpendingMeta, useSpending } from '@/data';
import { Card, CardHeader, ChartLegend, LineChart } from '@/design-system';

/** What was spent up to each day, as two lines. */
export function SpendingByDay({ meta }: { meta: SpendingMeta }) {
  const { t } = useTranslation();
  const namesOf = useSpendingNames();
  const { data: report } = useSpending(meta);
  if (!report) return null;
  const { days, month } = report;
  if (days.every(({ spent, comparedWith }) => !spent && !comparedWith)) {
    return null;
  }
  const names = namesOf(report);
  return (
    <Card>
      <CardHeader look="plain" title={t('Day by day')} />
      <LineChart
        label={t('Spent up to each day')}
        points={days.map(({ day }) => ({
          id: String(day),
          label:
            day === days.length
              ? t('Day {{day}} to the end', { day })
              : t('Day {{day}}', { day }),
          axisLabel: day % 7 === 0 || day === 1 ? String(day) : undefined,
        }))}
        series={[
          {
            id: 'compared',
            label: names.comparedWith,
            hue: 'gray',
            values: days.map(({ comparedWith }) => -comparedWith),
          },
          {
            id: month,
            label: names.month,
            hue: 'sky',
            values: days.map(({ spent }) => (spent === null ? null : -spent)),
          },
        ]}
      />
      <ChartLegend
        items={[
          { id: month, label: names.month, hue: 'sky' },
          { id: 'compared', label: names.comparedWith, hue: 'gray' },
        ]}
      />
    </Card>
  );
}
