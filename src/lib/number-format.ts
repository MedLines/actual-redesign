export type NumberFormat =
  | 'comma-dot'
  | 'dot-comma'
  | 'space-comma'
  | 'apostrophe-dot'
  | 'comma-dot-in';

export type Separators = { thousands: string; decimal: string };

// From getNumberFormat in Actual's packages/loot-core/src/shared/util.ts
const formats: Record<NumberFormat, Separators & { locale: string }> = {
  'comma-dot': { locale: 'en-US', thousands: ',', decimal: '.' },
  'dot-comma': { locale: 'de-DE', thousands: '.', decimal: ',' },
  'space-comma': { locale: 'fr-FR', thousands: '\u202F', decimal: ',' },
  'apostrophe-dot': { locale: 'de-CH', thousands: '\u2019', decimal: '.' },
  'comma-dot-in': { locale: 'en-IN', thousands: ',', decimal: '.' },
};

/** The marks a written amount has between its digits. */
export function getSeparators(format: NumberFormat): Separators {
  const { thousands, decimal } = formats[format];
  return { thousands, decimal };
}

const formatters = new Map<string, Intl.NumberFormat>();

/** Formats a number without its sign, `1234.5` as `1,234.50`. */
export function formatDigits(
  value: number,
  format: NumberFormat,
  decimalPlaces: number,
): string {
  const key = `${format} ${decimalPlaces}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(formats[format].locale, {
      minimumFractionDigits: decimalPlaces,
      maximumFractionDigits: decimalPlaces,
    });
    formatters.set(key, formatter);
  }
  const digits = formatter.format(Math.abs(value));
  return format === 'apostrophe-dot'
    ? digits.replaceAll("'", '\u2019')
    : digits;
}

/**
 * Reads a number the way a person types it: the last comma or dot is the
 * decimal mark, unless it is the thousands separator with three digits after it.
 */
export function parseNumber(text: string, format: NumberFormat): number | null {
  const plain = text.replaceAll('\u2212', '-');
  const mark = plain.match(/[,.](?=[^.,]*$)/);
  const isThousands =
    mark?.index !== undefined &&
    mark[0] === formats[format].thousands &&
    mark.index + 4 <= plain.length;

  if (mark?.index === undefined || isThousands) {
    return toNumber(plain.replace(/[^\d-]/g, ''));
  }
  const whole = plain.slice(0, mark.index).replace(/[^\d-]/g, '');
  const fraction = plain.slice(mark.index + 1).replace(/\D/g, '');
  return toNumber(`${whole}.${fraction}`);
}

function toNumber(text: string): number | null {
  const value = parseFloat(text);
  return Number.isNaN(value) ? null : value;
}
