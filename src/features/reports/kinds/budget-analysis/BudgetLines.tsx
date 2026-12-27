import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';

import { useIntervalAxis } from '../../shared/useIntervalAxis';

import type { BudgetAnalysisPoint } from '@/data';
import { ChartLegend, LineChart } from '@/design-system';

type BudgetLinesProps = {
  points: readonly BudgetAnalysisPoint[];
  hasBalance: boolean;
  isNarrow?: boolean;
  height: ComponentProps<typeof LineChart>['height'];
};

/** Budgeted, spent and left as lines. */
export function BudgetLines({
  points,
  hasBalance,
  height,
  isNarrow,
}: BudgetLinesProps) {
  const { t } = useTranslation();
  const axisOf = useIntervalAxis(isNarrow);
  const names = axisOf(
    points.map(({ month }) => month),
    'Monthly',
  );
  const lines = [
    {
      id: 'budgeted',
      label: t('Budgeted'),
      hue: 'sky' as const,
      values: points.map(({ budgeted }) => budgeted),
    },
    {
      id: 'spent',
      label: t('Spent'),
      hue: 'plum' as const,
      values: points.map(({ spent }) => -spent),
    },
    ...(hasBalance
      ? [
          {
            id: 'balance',
            label: t('Balance'),
            hue: 'leaf' as const,
            values: points.map(({ balance }) => balance),
          },
        ]
      : []),
  ];
  return (
    <>
      <LineChart
        label={t('Budgeted and spent each month')}
        points={points.map(({ month }, index) => ({
          id: month,
          label: names[index]?.label ?? '',
          axisLabel: names[index]?.axisLabel,
        }))}
        series={lines}
        height={height}
      />
      <ChartLegend items={lines} />
    </>
  );
}
