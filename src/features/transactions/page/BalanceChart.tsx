import { useTranslation } from 'react-i18next';

import { useTransactionNames } from '../shared/useTransactionNames';

import type { DailyBalance } from './useDailyBalances';

import { useDates } from '@/data';
import { ColumnChart } from '@/design-system';

type BalanceChartProps = {
  days: readonly DailyBalance[];
  height?: 'compact' | 'medium';
};

/** One column for each day. The days ahead are paler. */
export function BalanceChart({ days, height }: BalanceChartProps) {
  const { t } = useTranslation();
  const { today, format } = useDates();
  const { payeeOf } = useTransactionNames();

  const dayLabel = ({ date, payments: [first, ...others] }: DailyBalance) => {
    const day = format(date, 'EEE, MMM d');
    if (!first) return day;
    return others.length > 0
      ? t('{{day}}, after {{count}} payments', {
          day,
          count: others.length + 1,
        })
      : t('{{day}}, after {{payee}}', {
          day,
          payee: payeeOf(first.payee)?.name ?? t('a payment'),
        });
  };
  const axisLabel = (date: string) => {
    if (date === today) return t('Today');
    return date.endsWith('-01') ? format(date, 'MMM d') : undefined;
  };
  return (
    <ColumnChart
      label={t('Balance each day')}
      height={height}
      belowHue="amber"
      columns={days.map(day => ({
        id: day.date,
        label: dayLabel(day),
        value: day.balance,
        axisLabel: axisLabel(day.date),
        isCurrent: day.date === today,
        isExpected: day.isExpected,
      }))}
    />
  );
}
