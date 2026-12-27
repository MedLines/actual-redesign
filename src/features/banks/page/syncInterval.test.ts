import { expect, it } from 'vitest';

import { joinInterval, splitInterval } from './syncInterval';

it('writes an interval in its largest unit', () => {
  expect(splitInterval(120)).toEqual({ count: 2, unit: 'hour' });
  expect(splitInterval(90)).toEqual({ count: 90, unit: 'minute' });
  expect(joinInterval(2, 'week')).toBe(20160);
});
