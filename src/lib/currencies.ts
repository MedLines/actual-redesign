import type { NumberFormat } from './number-format';

export type Currency = {
  /** ISO 4217, or empty to show amounts without a currency. */
  code: string;
  name: string;
  symbol: string;
  decimalPlaces: number;
  numberFormat: NumberFormat;
  symbolFirst: boolean;
};

type CurrencyRow = [
  code: string,
  name: string,
  symbol: string,
  numberFormat: NumberFormat,
  symbolFirst: boolean,
  decimalPlaces?: number,
];

// From Actual's packages/loot-core/src/shared/currencies.ts
const rows: CurrencyRow[] = [
  ['AED', 'UAE Dirham', 'د.إ', 'comma-dot', false],
  ['ARS', 'Argentinian Peso', 'Arg$', 'dot-comma', true],
  ['AUD', 'Australian Dollar', 'A$', 'comma-dot', true],
  ['BDT', 'Bangladeshi Taka', '৳', 'comma-dot-in', true],
  ['BRL', 'Brazilian Real', 'R$', 'dot-comma', true],
  ['BYN', 'Belarusian Ruble', 'Br', 'space-comma', false],
  ['CAD', 'Canadian Dollar', 'CA$', 'comma-dot', true],
  ['CHF', 'Swiss Franc', 'CHF', 'apostrophe-dot', true],
  ['CLP', 'Chilean Peso', 'CLP$', 'dot-comma', true],
  ['CNY', 'Yuan Renminbi', '¥', 'comma-dot', true],
  ['COP', 'Colombian Peso', 'Col$', 'dot-comma', true],
  ['CRC', 'Costa Rican Colón', '₡', 'space-comma', true],
  ['CZK', 'Czech Koruna', 'Kč', 'space-comma', false],
  ['DKK', 'Danish Krone', 'kr', 'dot-comma', false],
  ['DOP', 'Dominican Peso', 'RD$', 'comma-dot', true],
  ['EGP', 'Egyptian Pound', 'ج.م', 'comma-dot', false],
  ['EUR', 'Euro', '€', 'dot-comma', false],
  ['GBP', 'Pound Sterling', '£', 'comma-dot', true],
  ['GTQ', 'Guatemalan Quetzal', 'Q', 'comma-dot', true],
  ['HKD', 'Hong Kong Dollar', 'HK$', 'comma-dot', true],
  ['HUF', 'Hungarian Forint', 'Ft', 'space-comma', false],
  ['IDR', 'Indonesian Rupiah', 'Rp', 'dot-comma', true],
  ['ILS', 'Israeli New Shekel', '₪', 'comma-dot', true],
  ['INR', 'Indian Rupee', '₹', 'comma-dot-in', true],
  ['IRR', 'Iranian Rial', '﷼', 'comma-dot', false, 0],
  ['JMD', 'Jamaican Dollar', 'J$', 'comma-dot', true],
  ['JPY', 'Japanese Yen', '¥', 'comma-dot', true, 0],
  ['KRW', 'South Korean Won', '₩', 'comma-dot', true, 0],
  ['LKR', 'Sri Lankan Rupee', 'Rs.', 'comma-dot', true],
  ['MDL', 'Moldovan Leu', 'L', 'dot-comma', false],
  ['MKD', 'Macedonian Denar', 'ден', 'dot-comma', false],
  ['MXN', 'Mexican Peso', '$', 'comma-dot', true],
  ['MYR', 'Malaysian Ringgit', 'RM', 'comma-dot', true],
  ['NOK', 'Norwegian Krone', 'kr', 'space-comma', false],
  ['PEN', 'Peruvian Sol', 'S/', 'comma-dot', true],
  ['PHP', 'Philippine Peso', '₱', 'comma-dot', true],
  ['PKR', 'Pakistani Rupee', 'Rs.', 'comma-dot', true],
  ['PLN', 'Polish Złoty', 'zł', 'space-comma', false],
  ['QAR', 'Qatari Riyal', 'ر.ق', 'comma-dot', false],
  ['RON', 'Romanian Leu', 'lei', 'dot-comma', false],
  ['RSD', 'Serbian Dinar', 'дин', 'dot-comma', false],
  ['RUB', 'Russian Ruble', '₽', 'space-comma', false],
  ['SAR', 'Saudi Riyal', 'ر.س', 'comma-dot', false],
  ['SEK', 'Swedish Krona', 'kr', 'space-comma', false],
  ['SGD', 'Singapore Dollar', 'S$', 'comma-dot', true],
  ['THB', 'Thai Baht', '฿', 'comma-dot', true],
  ['TRY', 'Turkish Lira', '₺', 'dot-comma', true],
  ['TWD', 'New Taiwan Dollar', 'NT$', 'comma-dot', true],
  ['TZS', 'Tanzanian Shilling', 'TSh', 'comma-dot', true],
  ['UAH', 'Ukrainian Hryvnia', '₴', 'space-comma', false],
  ['USD', 'US Dollar', '$', 'comma-dot', true],
  ['UYU', 'Uruguayan Peso', '$U', 'dot-comma', true],
  ['UZS', 'Uzbek Soum', 'UZS', 'space-comma', false],
  ['ZAR', 'South African Rand', 'R', 'space-comma', true],
];

const none: Currency = {
  code: '',
  name: 'None',
  symbol: '',
  decimalPlaces: 2,
  numberFormat: 'comma-dot',
  symbolFirst: true,
};

export const currencies: readonly Currency[] = [
  none,
  ...rows.map(
    ([code, name, symbol, numberFormat, symbolFirst, decimalPlaces = 2]) => ({
      code,
      name,
      symbol,
      decimalPlaces,
      numberFormat,
      symbolFirst,
    }),
  ),
];

export function getCurrency(code: string): Currency {
  return currencies.find(currency => currency.code === code) ?? none;
}
