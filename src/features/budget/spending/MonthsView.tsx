import { useTranslation } from 'react-i18next';

import { SpendingEmpty } from './SpendingEmpty';
import type { SpendingViewProps } from './SpendingViewProps';
import { useShortAmount } from './useShortAmount';
import { usualMonth } from './usualMonth';

import { AmountSummary, ColumnChart } from '@/design-system';
import { formatMonth } from '@/lib/months';

/** Whether this is a normal month. */
export function MonthsView({ spending }: SpendingViewProps) {
  const { t } = useTranslation();
  const short = useShortAmount();
  const { month, isCurrentMonth, spent, dayCount, daysPassed, purchases } =
    spending;
  const monthName = formatMonth(month, 'MMMM');
  const { months, scale, usual, highest } = usualMonth(month, purchases);

  if (months.length < 2) {
    return (
      <>
        <AmountSummary
          title={t('Spent in {{month}}', { month: monthName })}
          value={spent}
          detail={t('Your first month')}
        />
        <SpendingEmpty>
          {t('The next months line up here, so you can compare them.')}
        </SpendingEmpty>
      </>
    );
  }

  const daysLeft = dayCount - daysPassed;
  const difference = spent - usual;
  const detail = () => {
    if (isCurrentMonth && daysLeft > 0) {
      return t('{{month}} is at {{amount}}, {{count}} days to go', {
        month: monthName,
        amount: short(spent),
        count: daysLeft,
        defaultValue_one: '{{month}} is at {{amount}}, {{count}} day to go',
      });
    }
    const values = { month: monthName, amount: short(Math.abs(difference)) };
    return difference < 0
      ? t('{{month}} was {{amount}} lower', values)
      : t('{{month}} was {{amount}} higher', values);
  };
  /** The highest one keeps its amount unless that of the chosen month is next to it. */
  const hasAmount = (index: number) =>
    index === months.length - 1 ||
    (months[index]?.month === highest && index < months.length - 2);

  return (
    <>
      <AmountSummary
        title={t('A usual month')}
        value={Math.round(usual / 100) * 100}
        fraction="hide"
        detail={detail()}
      />
      <ColumnChart
        label={t('Spending in the last {{count}} months', {
          count: months.length,
        })}
        hue="leaf"
        height="fill"
        scale={scale.top}
        reference={{ value: usual, label: t('Usual'), look: 'dotted' }}
        columns={months.map((column, index) => ({
          id: column.month,
          label: formatMonth(column.month, 'MMMM yyyy'),
          axisLabel:
            (months.length - 1 - index) % 2 === 0
              ? formatMonth(column.month, 'MMM')
              : undefined,
          value: Math.max(0, column.spent),
          valueLabel: hasAmount(index) ? short(column.spent) : undefined,
          isCurrent: column.month === month,
          isDimmed: column.month !== month,
        }))}
      />
    </>
  );
}
