import { describe, expect, it } from 'vitest';

import { type Area, arrange, flow, settle } from './layout';

const area = (
  id: string,
  [x, y, width, height]: [number, number, number, number],
): Area => ({ id, x, y, width, height });

const placesOf = (areas: readonly Area[] | null) =>
  Object.fromEntries((areas ?? []).map(({ id, x, y }) => [id, [x, y]]));

const wide = area('wide', [0, 0, 8, 2]);
const third = area('third', [8, 0, 4, 2]);
const full = area('full', [0, 2, 12, 2]);

describe('the places of the cards', () => {
  it('puts a card in the first gap it fits', () => {
    expect(placesOf(flow([wide, full, third]))).toEqual({
      wide: [0, 0],
      full: [0, 2],
      third: [8, 0],
    });
  });

  it('moves the other cards out of the way of the one that is dropped', () => {
    const dropped = { ...full, y: 0 };
    expect(placesOf(settle([wide, third, dropped], 'full'))).toEqual({
      full: [0, 0],
      wide: [0, 2],
      third: [8, 2],
    });
  });

  it('closes the gap that a card leaves', () => {
    const below = area('below', [0, 7, 4, 1]);
    expect(placesOf(settle([wide, below], 'wide')).below).toEqual([0, 2]);
  });

  it('knows how far a card can go', () => {
    expect(arrange([wide, third], 'wide', 'back')).toBeNull();
    expect(arrange([wide, full], 'full', 'wider')).toBeNull();
    expect(placesOf(arrange([wide, third], 'third', 'back'))).toEqual({
      third: [0, 0],
      wide: [4, 0],
    });
  });
});
