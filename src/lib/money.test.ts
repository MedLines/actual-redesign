import { describe, expect, it } from 'vitest';

import { getCurrency } from './currencies';
import {
  defaultMoneyFormat,
  formatMoney,
  type MoneyFormat,
  parseLooseAmount,
  parseMoney,
  toCents,
} from './money';

const dollars: MoneyFormat = {
  ...defaultMoneyFormat,
  currency: getCurrency('USD'),
};
const euros: MoneyFormat = {
  ...defaultMoneyFormat,
  currency: getCurrency('EUR'),
  numberFormat: 'dot-comma',
  symbolPosition: 'after',
  spaceBetweenAmountAndSymbol: true,
};

describe('formatMoney', () => {
  it('puts the sign before the symbol', () => {
    expect(formatMoney(-123450, dollars)).toBe('−$1,234.50');
    expect(formatMoney(4550, dollars, { sign: 'always' })).toBe('+$45.50');
    expect(formatMoney(-4550, dollars, { sign: 'never' })).toBe('$45.50');
  });

  it('follows the number format and the place of the symbol', () => {
    expect(formatMoney(123450, euros)).toBe('1.234,50\u202F€');
    expect(
      formatMoney(12345678, { ...dollars, numberFormat: 'comma-dot-in' }),
    ).toBe('$1,23,456.78');
    expect(
      formatMoney(123450, { ...dollars, numberFormat: 'apostrophe-dot' }),
    ).toBe('$1’234.50');
  });

  it('shows no minus on an amount that rounds to zero', () => {
    expect(formatMoney(-20, dollars, { fraction: 'hide' })).toBe('$0');
  });

  it('rounds money in and money out the same way', () => {
    const whole = { fraction: 'hide' } as const;
    expect(formatMoney(254_450, dollars, whole)).toBe('$2,545');
    expect(formatMoney(-254_450, dollars, whole)).toBe('−$2,545');
  });

  it('knows currencies without cents', () => {
    expect(
      formatMoney(1234, { ...dollars, currency: getCurrency('JPY') }),
    ).toBe('¥1,234');
  });
});

describe('parseMoney', () => {
  it('reads what formatMoney writes', () => {
    for (const amount of [0, 5, -123456, 98765432]) {
      expect(parseMoney(formatMoney(amount, dollars), dollars)).toBe(amount);
      expect(parseMoney(formatMoney(amount, euros), euros)).toBe(amount);
    }
  });

  it('reads sums', () => {
    expect(parseMoney('12.50 + 3', dollars)).toBe(1550);
    expect(parseMoney('$100 / 3', dollars)).toBe(3333);
  });

  it('refuses what is not an amount', () => {
    expect(parseMoney('', dollars)).toBeNull();
    expect(parseMoney('twelve', dollars)).toBeNull();
    expect(parseMoney('12 +', dollars)).toBeNull();
  });
});

describe('toCents', () => {
  it('rounds without floating point errors', () => {
    expect(toCents(1.005)).toBe(101);
    expect(toCents(19.99)).toBe(1999);
    expect(Object.is(toCents(-0.001), 0)).toBe(true);
  });
});

describe('parseLooseAmount', () => {
  it.each([
    ['1,234.56', 1234.56],
    ['1.234,56', 1234.56],
    ['1.234', 1234],
    ['(30.00)', -30],
    ['−12,5 EUR', -12.5],
    ['$ 7', 7],
  ])('reads %s', (text, expected) => {
    expect(parseLooseAmount(text)).toBe(expected);
  });

  it('refuses text without digits', () => {
    expect(parseLooseAmount('n/a')).toBeNull();
  });
});
