import { type NumberFormat, parseNumber } from './number-format';

type Reader = { text: string; index: number; format: NumberFormat };

class UnreadableSum extends Error {}

function peek(reader: Reader): string {
  return reader.text.charAt(reader.index);
}

function readIf(reader: Reader, characters: string): string | null {
  const next = peek(reader);
  if (next === '' || !characters.includes(next)) return null;
  reader.index += 1;
  return next;
}

function readNumber(reader: Reader): number {
  const sign = readIf(reader, '-') ? -1 : 1;
  const match = /^(?:[\d,.'\u2019]|\p{Sc})+/u.exec(
    reader.text.slice(reader.index),
  );
  const value = match ? parseNumber(match[0], reader.format) : null;
  if (!match || value === null) throw new UnreadableSum();
  reader.index += match[0].length;
  return sign * value;
}

function readFactor(reader: Reader): number {
  const negative = reader.text.startsWith('-(', reader.index);
  if (negative) reader.index += 1;
  if (!readIf(reader, '(')) return readNumber(reader);
  const value = readSum(reader);
  if (!readIf(reader, ')')) throw new UnreadableSum();
  return negative ? -value : value;
}

function readPower(reader: Reader): number {
  const base = readFactor(reader);
  return readIf(reader, '^') ? base ** readPower(reader) : base;
}

function readProduct(reader: Reader): number {
  let value = readPower(reader);
  for (
    let operator = readIf(reader, '*/');
    operator;
    operator = readIf(reader, '*/')
  ) {
    const next = readPower(reader);
    value = operator === '*' ? value * next : value / next;
  }
  return value;
}

function readSum(reader: Reader): number {
  let value = readProduct(reader);
  for (
    let operator = readIf(reader, '+-');
    operator;
    operator = readIf(reader, '+-')
  ) {
    const next = readProduct(reader);
    value = operator === '+' ? value + next : value - next;
  }
  return value;
}

/**
 * Works out a sum typed in an amount field, such as `12.50 + 3 * (4 - 1)`.
 * Returns `null` when it cannot be read or has no finite result. Follows
 * Actual's packages/loot-core/src/shared/arithmetic.ts.
 */
export function evaluateArithmetic(
  text: string,
  format: NumberFormat = 'comma-dot',
): number | null {
  const reader: Reader = {
    text: text
      .replace(/\s/g, '')
      .replaceAll('\u2212', '-')
      .replaceAll('\u00D7', '*')
      .replaceAll('\u00F7', '/'),
    index: 0,
    format,
  };
  try {
    const value = readSum(reader);
    const isFinished = reader.index === reader.text.length;
    return isFinished && Number.isFinite(value) ? value : null;
  } catch (error) {
    if (error instanceof UnreadableSum) return null;
    throw error;
  }
}
