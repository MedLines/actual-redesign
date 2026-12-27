import { evaluateArithmetic } from './arithmetic';
import { type Currency, getCurrency } from './currencies';
import { formatDigits, type NumberFormat } from './number-format';

export type { NumberFormat } from './number-format';

/** How a budget shows its amounts. */
export type MoneyFormat = {
  currency: Currency;
  numberFormat: NumberFormat;
  /** Show whole units only. */
  hideFraction: boolean;
  symbolPosition: 'before' | 'after';
  spaceBetweenAmountAndSymbol: boolean;
};

export const defaultMoneyFormat: MoneyFormat = {
  currency: getCurrency(''),
  numberFormat: 'comma-dot',
  hideFraction: false,
  symbolPosition: 'before',
  spaceBetweenAmountAndSymbol: false,
};

export type FormatMoneyOptions = {
  /** `always` puts a plus before money coming in, `never` drops the minus. */
  sign?: 'auto' | 'always' | 'never';
  /** `auto` follows the budget, `hide` rounds to whole units. */
  fraction?: 'auto' | 'show' | 'hide';
  symbol?: boolean;
};

const MINUS = '\u2212';
const NARROW_SPACE = '\u202F';

function signOf(value: number, sign: FormatMoneyOptions['sign']): string {
  if (sign === 'never' || value === 0) return '';
  if (value < 0) return MINUS;
  return sign === 'always' ? '+' : '';
}

/** Formats a whole number of cents, `-123450` as `−$1,234.50`. */
export function formatMoney(
  amount: number,
  format: MoneyFormat = defaultMoneyFormat,
  { sign = 'auto', fraction = 'auto', symbol = true }: FormatMoneyOptions = {},
): string {
  const { currency } = format;
  const hidesFraction =
    fraction === 'hide' || (fraction === 'auto' && format.hideFraction);
  const decimalPlaces = hidesFraction ? 0 : currency.decimalPlaces;
  const scale = 10 ** decimalPlaces;
  // The size is rounded and not the value, or half a unit would go one way in and another way out.
  const size = Math.abs(toUnits(amount, currency));
  const value =
    (Math.sign(amount) * Math.round((size + Number.EPSILON) * scale)) / scale;
  const digits = formatDigits(value, format.numberFormat, decimalPlaces);
  const prefix = signOf(value, sign);
  if (!symbol || currency.symbol === '') return prefix + digits;

  const space = format.spaceBetweenAmountAndSymbol ? NARROW_SPACE : '';
  return format.symbolPosition === 'before'
    ? `${prefix}${currency.symbol}${space}${digits}`
    : `${prefix}${digits}${space}${currency.symbol}`;
}

/**
 * Reads what was typed in an amount field, sums included. Returns whole cents,
 * or `null` when it cannot be read.
 */
export function parseMoney(
  text: string,
  format: MoneyFormat = defaultMoneyFormat,
): number | null {
  const { symbol } = format.currency;
  const withoutSymbol = symbol === '' ? text : text.replaceAll(symbol, '');
  const units = evaluateArithmetic(withoutSymbol, format.numberFormat);
  if (units === null) return null;
  const amount = toCents(units, format.currency);
  return Number.isSafeInteger(amount) ? amount : null;
}

/** `12.5` as `1250`. */
export function toCents(
  units: number,
  { decimalPlaces }: Pick<Currency, 'decimalPlaces'> = { decimalPlaces: 2 },
): number {
  const amount = Math.round(
    Number((units * 10 ** decimalPlaces).toPrecision(15)),
  );
  return amount === 0 ? 0 : amount;
}

/** `1250` as `12.5`. */
export function toUnits(
  amount: number,
  { decimalPlaces }: Pick<Currency, 'decimalPlaces'> = { decimalPlaces: 2 },
): number {
  return amount / 10 ** decimalPlaces;
}

/**
 * Reads an amount from a bank file, whatever its separators are. Follows
 * looselyParseAmount in Actual's packages/loot-core/src/shared/util.ts.
 */
export function parseLooseAmount(text: string): number | null {
  const plain = text.trim().replaceAll(MINUS, '-');
  const isNegative = plain.startsWith('(') && plain.endsWith(')');
  const amount = isNegative ? `-${plain.slice(1, -1).replace('-', '')}` : plain;

  // Three digits after the mark may be thousands, so they are not decimals.
  const mark = /[.,](\d{4,9}|\d{1,2})[^\d.,]*$/.exec(amount);
  const digitsOf = (part: string) => part.replace(/[^\d-]/g, '');
  const value = parseFloat(
    mark
      ? `${digitsOf(amount.slice(0, mark.index))}.${digitsOf(amount.slice(mark.index))}`
      : digitsOf(amount),
  );
  return Number.isNaN(value) ? null : value;
}

export function sum(amounts: Iterable<number>): number {
  let total = 0;
  for (const amount of amounts) total += amount;
  return total;
}
