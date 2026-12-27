import { useDates } from '@/data';
import { ColumnChart, type Hue } from '@/design-system';
import { addMonths, formatMonth, monthOf, monthsFrom } from '@/lib/months';

type LastTwelveMonthsProps = {
  /** What the columns add up, for screen readers. */
  label: string;
  hue: Hue;
  amountByMonth: ReadonlyMap<string, number>;
};

export function LastTwelveMonths({
  label,
  hue,
  amountByMonth,
}: LastTwelveMonthsProps) {
  const { today } = useDates();
  const current = monthOf(today);
  return (
    <ColumnChart
      label={label}
      hue={hue}
      height="compact"
      columns={monthsFrom(addMonths(current, -11), current).map(month => ({
        id: month,
        label: formatMonth(month, 'MMMM yyyy'),
        axisLabel: formatMonth(month, 'MMMMM'),
        value: amountByMonth.get(month) ?? 0,
        isCurrent: month === current,
      }))}
    />
  );
}
