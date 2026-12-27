import { expect, test } from 'vitest';

import { nextSlots } from './monthSlots';

test('another month takes over the place', () => {
  expect(nextSlots({ '2026-12': 0 }, ['2026-11'])).toEqual({ '2026-11': 0 });
});

test('a month that still shows keeps its place', () => {
  expect(
    nextSlots({ '2026-11': 0, '2026-12': 1 }, ['2026-12', '2027-01']),
  ).toEqual({ '2026-12': 1, '2027-01': 3 });
  expect(nextSlots({ '2026-12': 4 }, ['2026-11', '2026-12'])).toEqual({
    '2026-11': 5,
    '2026-12': 4,
  });
});
