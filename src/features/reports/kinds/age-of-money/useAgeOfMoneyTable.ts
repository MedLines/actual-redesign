import { useTranslation } from 'react-i18next';

import type { ReportTableData } from '../../shared/reportTable';
import { useIntervalName } from '../../shared/useIntervalName';

import { intervalOfGranularity } from './intervalOfGranularity';

import { type AgeOfMoneyMeta, useAgeOfMoney } from '@/data';

export function useAgeOfMoneyTable(
  meta: AgeOfMoneyMeta,
): ReportTableData | undefined {
  const { t } = useTranslation();
  const intervalName = useIntervalName();
  const { data: report } = useAgeOfMoney(meta);
  if (!report) return undefined;
  const { granularity = 'monthly' } = meta;
  const names = { daily: t('Day'), weekly: t('Week'), monthly: t('Month') };
  return {
    label: t('Age of money over time'),
    columns: [
      { id: 'interval', label: names[granularity] },
      { id: 'age', label: t('Days') },
    ],
    rows: report.points.toReversed().map(({ interval, age }) => ({
      id: interval,
      cells: {
        interval: {
          text: intervalName(interval, intervalOfGranularity[granularity])
            .label,
        },
        age: { text: String(age) },
      },
    })),
  };
}
