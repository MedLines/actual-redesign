import { readRows } from './readRows';

const delimiters = [',', ';', '\t', '|'];
const LINES_TO_READ = 20;

/** How much of the text falls into columns when it is split this way. */
function tableSize(text: string, delimiter: string): number {
  const rowsByWidth = new Map<number, number>();
  for (const { length: width } of readRows(text, delimiter)) {
    rowsByWidth.set(width, (rowsByWidth.get(width) ?? 0) + 1);
  }
  const sizes = [...rowsByWidth].map(([width, rows]) => (width - 1) * rows);
  return Math.max(0, ...sizes);
}

/**
 * Finds what splits the columns by trying each on the first lines. Not in
 * Actual, which starts with a comma.
 */
export function guessDelimiter(text: string): string {
  const start = text.split('\n', LINES_TO_READ).join('\n');
  const candidates = delimiters.map(delimiter => ({
    delimiter,
    size: tableSize(start, delimiter),
  }));
  return candidates.reduce((best, candidate) =>
    candidate.size > best.size ? candidate : best,
  ).delimiter;
}
