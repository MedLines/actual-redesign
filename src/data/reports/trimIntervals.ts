type Valued = { value: number };

/**
 * The part of a list of intervals that has something in it, in the totals or in
 * any row. Empty intervals between two that are not stay.
 */
export function usedRange(
  series: readonly (readonly Valued[])[],
): [start: number, end: number] {
  const used = series.flatMap(values =>
    values.flatMap(({ value }, index) => (value === 0 ? [] : [index])),
  );
  return used.length === 0
    ? [0, 0]
    : [Math.min(...used), Math.max(...used) + 1];
}
