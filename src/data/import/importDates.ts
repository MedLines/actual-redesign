import type { ImportDateFormat } from '../types';

import { isDay } from '@/lib/dates';

/** In the order they are tried when the format has to be guessed. */
export const importDateFormats: readonly ImportDateFormat[] = [
  'yyyy mm dd',
  'yy mm dd',
  'mm dd yyyy',
  'mm dd yy',
  'dd mm yyyy',
  'dd mm yy',
];

const monthNames = [
  /\bjan(\.|uary)?\b/i,
  /\bfeb(\.|ruary)?\b/i,
  /\bmar(\.|ch)?\b/i,
  /\bapr(\.|il)?\b/i,
  /\bmay\.?\b/i,
  /\bjun(\.|e)?\b/i,
  /\bjul(\.|y)?\b/i,
  /\baug(\.|ust)?\b/i,
  /\bsep(\.|t\.?|tember)?\b/i,
  /\boct(\.|ober)?\b/i,
  /\bnov(\.|ember)?\b/i,
  /\bdec(\.|ember)?\b/i,
];

function dateParts(text: string, order: string[]): string[] {
  const numeric = monthNames.reduce(
    (result, name, index) => result.replace(name, String(index + 1)),
    text,
  );
  const groups = numeric.match(/\d+/g) ?? [];
  if (groups.length >= 3) return groups.slice(0, 3);
  // Without separators, each part is as long as the format says.
  let digits = groups.join('');
  return order.map(({ length }) => {
    const part = digits.slice(0, length);
    digits = digits.slice(length);
    return part;
  });
}

/** Reads a date as `2026-12-26`. `null` when it does not fit the format. */
export function parseImportDate(
  text: string,
  format: ImportDateFormat,
): string | null {
  const order = format.split(' ');
  const parts = dateParts(text, order);
  const part = (unit: string) =>
    parts[order.findIndex(name => name.startsWith(unit))] ?? '';
  const year = order.includes('yyyy') ? part('y') : `20${part('y')}`;
  const day = [year, part('m').padStart(2, '0'), part('d').padStart(2, '0')];
  const date = day.join('-');
  return isDay(date) ? date : null;
}

const dateShape = /^\d{1,4}([-/.])\d{1,2}\1\d{1,4}(?:[ T].*)?$/;

/** Whether this is a date in figures, and not an amount such as `1.234,56`. */
export function looksLikeDate(text: string): boolean {
  return (
    dateShape.test(text) &&
    importDateFormats.some(format => parseImportDate(text, format) !== null)
  );
}

/** The format that reads the most dates, and the first of those that do. */
export function guessDateFormat(dates: readonly string[]): ImportDateFormat {
  const candidates = importDateFormats.map(format => ({
    format,
    count: dates.filter(date => parseImportDate(date, format) !== null).length,
  }));
  return candidates.reduce((best, candidate) =>
    candidate.count > best.count ? candidate : best,
  ).format;
}
