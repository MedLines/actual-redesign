/** Adds the areas up from the bottom, so each one stands on the one before it. */
export function stackLines<Line extends { values: readonly (number | null)[] }>(
  series: readonly Line[],
  isStacked: boolean,
) {
  const heightsBelow: number[] = [];
  return series.map(line => ({
    ...line,
    points: line.values.map((value, index) => {
      if (value === null) return null;
      const bottom = isStacked ? (heightsBelow[index] ?? 0) : 0;
      if (isStacked) heightsBelow[index] = bottom + value;
      return { bottom, top: bottom + value };
    }),
  }));
}
