import { BudgetSourceError } from '../BudgetSourceError';
import type { ImportFileType, ParsedFile, ParseFileOptions } from '../types';

import { parseCamt } from './camt';
import { parseCsv } from './csv';
import { decodeDeclaredText, decodeText } from './decodeText';
import { parseOfx } from './ofx';
import { parseQif } from './qif';
import { parseXlsx } from './xlsx';

const fileTypes: Record<string, ImportFileType> = {
  csv: 'csv',
  tsv: 'tsv',
  qif: 'qif',
  ofx: 'ofx',
  qfx: 'qfx',
  xlsx: 'xlsx',
  xml: 'xml',
};

/** What the file picker accepts. */
export const importFileExtensions = Object.keys(fileTypes).map(
  extension => `.${extension}`,
);

function importFileType(filename: string): ImportFileType {
  const extension = filename.split('.').at(-1)?.toLowerCase() ?? '';
  const type = fileTypes[extension];
  if (!type) {
    throw new BudgetSourceError(
      'invalid-file',
      `Files that end in .${extension} cannot be imported`,
    );
  }
  return type;
}

/** Reads a file from a bank. What it could not read is in `errors`. */
export async function parseFile(
  bytes: Uint8Array,
  filename: string,
  options: ParseFileOptions = {},
): Promise<ParsedFile> {
  const type = importFileType(filename);
  switch (type) {
    case 'csv':
      return parseCsv(decodeText(bytes, options.encoding), options);
    case 'tsv':
      return parseCsv(decodeText(bytes, options.encoding), {
        ...options,
        delimiter: '\t',
      });
    case 'qif':
      return parseQif(decodeText(bytes, options.encoding), options);
    case 'ofx':
    case 'qfx':
      return parseOfx(decodeDeclaredText(bytes), options);
    case 'xlsx':
      return parseXlsx(bytes, options);
    case 'xml':
      return parseCamt(decodeDeclaredText(bytes), options);
  }
}
