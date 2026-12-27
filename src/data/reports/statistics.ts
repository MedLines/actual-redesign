import { sum } from '@/lib/money';

export function mean(values: readonly number[]): number {
  return values.length === 0 ? 0 : sum(values) / values.length;
}

export function median(values: readonly number[]): number {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const upper = sorted[middle] ?? 0;
  if (sorted.length % 2 === 1) return upper;
  return ((sorted[middle - 1] ?? 0) + upper) / 2;
}

/** Makes the median deviation comparable with a standard deviation. */
const DEVIATION_FACTOR = 1.4826;
const MOST_DEVIATIONS = 3;

/** The median without the values that are far from the others. */
export function medianWithoutOutliers(values: readonly number[]): number {
  const middle = median(values);
  const deviation = median(values.map(value => Math.abs(value - middle)));
  const reach = DEVIATION_FACTOR * deviation * MOST_DEVIATIONS;
  return median(values.filter(value => Math.abs(value - middle) <= reach));
}
