import { useTranslation } from 'react-i18next';

import { type SpendingDay, sizeOf, spendingDays } from './spendingDays';
import { SpendingEmpty } from './SpendingEmpty';
import type { SpendingViewProps } from './SpendingViewProps';
import { useDayText } from './useDayText';
import { useShortAmount } from './useShortAmount';

import { useDates, useUpcoming } from '@/data';
import { AmountSummary, ChartLegend, ColumnChart } from '@/design-system';
import { formatMonth, monthOf } from '@/lib/months';

function kindOf({ spent, due }: SpendingDay) {
  if (spent < 0) return 'back';
  return spent === 0 && due > 0 ? 'due' : 'solid';
}

/** What each day of the month cost. */
export function DaysView({ spending }: SpendingViewProps) {
  const { t } = useTranslation();
  const { today, format } = useDates();
  const { data: upcoming = [] } = useUpcoming({ length: 'currentMonth' });
  const short = useShortAmount();
  const dayText = useDayText(today);

  const { month, isCurrentMonth, daysPassed, purchases } = spending;
  const monthName = formatMonth(month, 'MMMM');
  const { days, scale, usual, highest, labelled, moneyBack, hasBills } =
    spendingDays({
      month,
      today,
      daysPassed,
      purchases: purchases.filter(({ day }) => monthOf(day) === month),
      bills: upcoming,
    });

  const detail = () => {
    if (highest) {
      return t('Most was {{amount}} on {{day}}', {
        amount: short(highest.spent),
        day: format(highest.day, 'EEEE, MMM d'),
      });
    }
    return moneyBack > 0
      ? t('More money came back than went out')
      : t('Nothing spent in {{month}} yet', { month: monthName });
  };

  const axisLabel = (day: string, index: number) => {
    if (isCurrentMonth && day === today) return t('Today');
    const isNearToday = isCurrentMonth && Math.abs(index + 1 - daysPassed) < 4;
    return index % 7 === 0 && !isNearToday ? String(index + 1) : undefined;
  };

  const legend = [
    ...(hasBills
      ? [
          {
            id: 'due',
            label: t('Bill due'),
            hue: 'gray' as const,
            look: 'due' as const,
          },
        ]
      : []),
    ...(moneyBack > 0
      ? [
          {
            id: 'back',
            label: t('Money back, {{amount}}', { amount: short(moneyBack) }),
            hue: 'leaf' as const,
            look: 'back' as const,
          },
        ]
      : []),
  ];

  return (
    <>
      <AmountSummary
        title={t('A usual day')}
        value={Math.round(usual / 100) * 100}
        fraction="hide"
        detail={detail()}
      />
      {days.every(day => sizeOf(day) === 0) ? (
        <SpendingEmpty>{t('Each day gets a bar as you spend.')}</SpendingEmpty>
      ) : (
        <ColumnChart
          label={t('Spending on each day of {{month}}', { month: monthName })}
          hue="leaf"
          height="fill"
          scale={scale.top}
          reference={
            usual > 0
              ? { value: usual, label: t('Usual'), look: 'dotted' }
              : undefined
          }
          columns={days.map((day, index) => ({
            id: day.day,
            label: format(day.day, 'MMM d'),
            axisLabel: axisLabel(day.day, index),
            isCurrent: isCurrentMonth && day.day === today,
            value: sizeOf(day),
            valueLabel: labelled.has(day.day) ? short(sizeOf(day)) : undefined,
            kind: kindOf(day),
            tip: dayText(day),
          }))}
        />
      )}
      {legend.length > 0 && <ChartLegend items={legend} />}
    </>
  );
}
