import type { NetWorthReport } from '@/data';

type Points = NetWorthReport['points'];

/** Leaves out the first point, which is where the period starts from. */
export function pointsInPeriod(points: Points): Points {
  return points.length > 1 ? points.slice(1) : points;
}
