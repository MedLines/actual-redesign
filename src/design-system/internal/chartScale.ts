/** The part of a chart that its marks take when their values are written above them. */
export const valueRoom = 0.88;

/** The highest and lowest value of a chart, with zero always inside. */
export function extentOf(values: Iterable<number>): {
  low: number;
  high: number;
  range: number;
} {
  let low = 0;
  let high = 0;
  for (const value of values) {
    low = Math.min(low, value);
    high = Math.max(high, value);
  }
  return { low, high, range: high - low || 1 };
}

/** A few round values between zero and `high`, for the lines behind a chart. */
export function roundSteps(high: number, count = 3): number[] {
  if (high <= 0) return [];
  const rough = high / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step =
    [1, 2, 2.5, 5, 10].map(factor => factor * power).find(s => s >= rough) ??
    rough;
  const steps: number[] = [];
  for (let value = step; value <= high; value += step) steps.push(value);
  return steps;
}
