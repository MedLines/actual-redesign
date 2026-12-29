/** From one tick to the next. */
export const tickStep = 6;
/** Between the end of the bar and the first tick. */
export const tickGap = 3;

/** Every length on whole ticks. Older browsers have no `round()` and leave this out. */
export const canStep = '@supports (width: round(down, 1px, 1px))';

/** Ends with a whole tick, so a full bar, stripes and ticks all end at the same place. */
export const steppedWidth = `calc(round(down, 100% - 1px, ${tickStep}px) + 1px)`;

/**
 * Where a bar ends that is not full: just before a tick. So its length is right
 * to half a step, and the gap is the same in every bar.
 */
export const steppedEnd = `calc(clamp(${tickStep}px, round(var(--share) + ${tickGap}px, ${tickStep}px), 100% - 1px) - ${tickGap}px)`;

/** Shows the ticks from the end of the bar on. A pixel later, as a tick may move to a whole one. */
export const ticksAfter = (end: string) =>
  `inset(-1px -2px -1px calc(${end} + 1px))`;

/** The same end as in the styles, in pixels, for a movement from one share to another. */
export function endOf(share: number, track: number): number {
  if (share <= 0) return 0;
  if (share >= 1) return track;
  const tick = Math.round((share * track + tickGap) / tickStep) * tickStep;
  return Math.max(tickStep, Math.min(tick, track - 1)) - tickGap;
}
