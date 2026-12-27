/**
 * Numbers from 0 to 1 that are the same for the same seed, so that a report
 * does not change while it is looked at. From mulberry32 in Actual's
 * reports/reports/monte-carlo/monteCarloSimulation.ts.
 */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** Numbers around 0 with a standard deviation of 1. */
export function createNormalRandom(random: () => number): () => number {
  return () => {
    const distance = Math.sqrt(-2 * Math.log(1 - random()));
    return distance * Math.cos(2 * Math.PI * random());
  };
}
