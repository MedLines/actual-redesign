import { describe, expect, it } from 'vitest';

import {
  formatDigits,
  getSeparators,
  type NumberFormat,
} from './number-format';

const formats: NumberFormat[] = [
  'comma-dot',
  'dot-comma',
  'space-comma',
  'apostrophe-dot',
  'comma-dot-in',
];

describe('getSeparators', () => {
  it('gives the marks of a format', () => {
    expect(getSeparators('comma-dot')).toEqual({
      thousands: ',',
      decimal: '.',
    });
    expect(getSeparators('dot-comma')).toEqual({
      thousands: '.',
      decimal: ',',
    });
  });

  it.each(formats)('gives the marks that %s is written with', format => {
    const { thousands, decimal } = getSeparators(format);
    expect(formatDigits(1234.5, format, 2)).toBe(
      `1${thousands}234${decimal}50`,
    );
  });
});
