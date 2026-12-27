type CutOptions = {
  /** How many values may be cut short. */
  most: number;
  /** How many times the next value a cut one has to be. */
  times: number;
  /** Whether these positions may be cut together, so that their amounts fit. */
  canCut?: (positions: readonly number[]) => boolean;
};

export type ChartScale = {
  /** The value that fills the chart. */
  top: number;
  /** Values from here on are cut short. */
  cutFrom: number;
};

/** Cuts a few values far above the rest short, so that the others stay readable. */
export function scaleWithCuts(
  values: readonly number[],
  { most, times, canCut = () => true }: CutOptions,
): ChartScale {
  const sizes = values.map(Math.abs);
  const ranked = sizes.filter(size => size > 0).sort((a, b) => b - a);
  for (let count = most; count > 0; count--) {
    const lowestCut = ranked[count - 1];
    const next = ranked[count];
    if (lowestCut === undefined || next === undefined) continue;
    const leavesTwo = ranked.length > count + 1;
    if (!leavesTwo || lowestCut <= next * times) continue;
    const positions = sizes.flatMap((size, position) =>
      size >= lowestCut ? [position] : [],
    );
    if (canCut(positions)) return { top: next * 1.7, cutFrom: lowestCut };
  }
  return { top: Math.max(1, ranked[0] ?? 0), cutFrom: Infinity };
}
