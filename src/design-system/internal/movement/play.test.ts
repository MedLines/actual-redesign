import { expect, it } from 'vitest';

import { toMilliseconds } from './play';

it.each([
  ['240ms', 240],
  ['.24s', 240],
  ['0.9s', 900],
  ['', 0],
])('reads %s, however the stylesheet was written', (time, expected) => {
  expect(toMilliseconds(time)).toBe(expected);
});
