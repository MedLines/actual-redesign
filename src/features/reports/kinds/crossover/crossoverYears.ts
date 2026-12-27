import type { CrossoverReport } from '@/data';
import { yearOf } from '@/lib/months';

type CrossoverPoint = CrossoverReport['points'][number];

/** The last month of each year, which stands for the year. Starts with this year. */
export function crossoverYears(
  points: readonly CrossoverPoint[],
  today: string,
): CrossoverPoint[] {
  return points.filter((point, index) => {
    const next = points[index + 1];
    const year = yearOf(point.month);
    return (
      year >= yearOf(today) &&
      (next === undefined || yearOf(next.month) !== year)
    );
  });
}
