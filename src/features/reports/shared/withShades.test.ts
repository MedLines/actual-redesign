import { expect, test } from 'vitest';

import { withShades } from './withShades';

test('parts of one hue get a shade each, and other hues start again', () => {
  const parts = (['leaf', 'leaf', 'sky', 'leaf'] as const).map(hue => ({
    hue,
  }));
  expect(withShades(parts).map(({ shade }) => shade)).toEqual([0, 1, 0, 2]);
});
