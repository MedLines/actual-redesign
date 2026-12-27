import { sum } from '@/lib/money';

/** The straight line that lies closest to the values. */
export function trendOf(values: readonly number[]): number[] {
  const count = values.length;
  if (count < 2) return [...values];
  const middle = (count - 1) / 2;
  const average = sum(values) / count;
  const slope =
    sum(values.map((value, index) => (index - middle) * (value - average))) /
    sum(values.map((_, index) => (index - middle) ** 2));
  return values.map((_, index) =>
    Math.round(average + slope * (index - middle)),
  );
}
