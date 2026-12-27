import { describe, expect, it } from 'vitest';

import { evaluateArithmetic } from './arithmetic';

describe('evaluateArithmetic', () => {
  it.each([
    ['1 + 2 * 3', 7],
    ['(1 + 2) * 3', 9],
    ['10 / 4 - 1', 1.5],
    ['-5 + 2', -3],
    ['2 * -(3 + 1)', -8],
    ['2 ^ 3 ^ 2', 512],
    ['1,250.50 − 0.50', 1250],
    ['6 × 7', 42],
  ])('works out %s', (text, expected) => {
    expect(evaluateArithmetic(text)).toBe(expected);
  });

  it('follows the number format', () => {
    expect(evaluateArithmetic('1.250,50 + 1', 'dot-comma')).toBe(1251.5);
  });

  it.each(['', '1 +', '(1 + 2', '1 2)', '5 / 0', 'abc'])('refuses %j', text => {
    expect(evaluateArithmetic(text)).toBeNull();
  });
});
