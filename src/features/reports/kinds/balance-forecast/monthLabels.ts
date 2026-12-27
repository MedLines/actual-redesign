import { formatMonth, monthOf } from '@/lib/months';

/** How much of the axis "Today" takes, as a share of its length. */
const roomForToday = { wide: 0.07, narrow: 0.16 };

/** The name of a month below its first column that has room for it. */
export function monthLabels(
  days: readonly string[],
  width: keyof typeof roomForToday,
): (string | undefined)[] {
  const first = days[0];
  let named = first && monthOf(first);
  return days.map((day, index) => {
    const month = monthOf(day);
    const isLast = index >= days.length - 1;
    if (
      month === named ||
      isLast ||
      index < days.length * roomForToday[width]
    ) {
      return undefined;
    }
    named = month;
    return formatMonth(month, 'MMM');
  });
}
