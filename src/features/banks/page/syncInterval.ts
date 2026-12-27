export type IntervalUnit = 'minute' | 'hour' | 'day' | 'week';

/** The most often a bank may be asked. */
export const SHORTEST = 15;

const minutesIn: Record<IntervalUnit, number> = {
  minute: 1,
  hour: 60,
  day: 60 * 24,
  week: 60 * 24 * 7,
};

/** 120 minutes are 2 hours: the largest unit that divides them. */
export function splitInterval(minutes: number): {
  count: number;
  unit: IntervalUnit;
} {
  const units: IntervalUnit[] = ['week', 'day', 'hour'];
  const unit =
    minutes > 0
      ? (units.find(candidate => minutes % minutesIn[candidate] === 0) ??
        'minute')
      : 'hour';
  return { count: Math.max(1, minutes / minutesIn[unit]), unit };
}

export function joinInterval(count: number, unit: IntervalUnit): number {
  return Math.max(1, Math.round(count)) * minutesIn[unit];
}
