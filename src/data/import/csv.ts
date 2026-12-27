import type { ParsedFile, ParseFileOptions } from '../types';

import { guessDelimiter } from './guessDelimiter';
import { readRows } from './readRows';

function withoutSkippedLines(
  text: string,
  skipStart: number,
  skipEnd: number,
): string | null {
  if (skipStart === 0 && skipEnd === 0) return text;
  const lines = text.split(/\r?\n/);
  if (skipStart + skipEnd >= lines.length) return null;
  return lines.slice(skipStart, lines.length - skipEnd).join('\n');
}

/** A name for each column, also where the header leaves it out or repeats it. */
function columnNames(header: readonly string[], count: number): string[] {
  const names: string[] = [];
  for (let index = 0; index < count; index++) {
    const name = header[index] || String(index + 1);
    names.push(names.includes(name) ? `${name} (${index + 1})` : name);
  }
  return names;
}

export function toImportRows(
  cells: readonly string[][],
  hasHeaderRow: boolean,
): ParsedFile {
  const width = Math.max(0, ...cells.map(row => row.length));
  const columns = columnNames(hasHeaderRow ? (cells[0] ?? []) : [], width);
  return {
    kind: 'rows',
    columns,
    rows: cells
      .slice(hasHeaderRow ? 1 : 0)
      .map(row =>
        Object.fromEntries(
          columns.map((column, index) => [column, row[index] ?? '']),
        ),
      ),
    errors: [],
  };
}

export function noImportRows(error: string): ParsedFile {
  return { kind: 'rows', columns: [], rows: [], errors: [error] };
}

export function parseCsv(
  text: string,
  {
    hasHeaderRow = true,
    delimiter,
    skipStartLines = 0,
    skipEndLines = 0,
  }: ParseFileOptions = {},
): ParsedFile {
  const contents = withoutSkippedLines(
    text,
    Math.max(0, skipStartLines),
    Math.max(0, skipEndLines),
  );
  if (contents === null) {
    return noImportRows('Cannot skip more lines than exist in the file');
  }
  return toImportRows(
    readRows(contents, delimiter ?? guessDelimiter(contents)),
    hasHeaderRow,
  );
}
