import type {
  ImportedTransaction,
  ParsedFile,
  ParseFileOptions,
} from '../types';

import { findAll, parseMarkup, textAt } from './markup';
import { payeeAndNotes } from './payeeAndNotes';

import { isDay } from '@/lib/dates';

/** Reads amounts the many ways banks write them: `(30.00)`, `-19,78`, `$5`. */
function parseOfxAmount(text: string): number | null {
  const trimmed = text.trim();
  const signed = /^\(.*\)$/.test(trimmed)
    ? `-${trimmed.slice(1, -1)}`
    : trimmed;
  const withPoint = signed.includes('.') ? signed : signed.replace(',', '.');
  const [whole = '', ...decimals] = withPoint
    .replace(/[^\d.-]/g, '')
    .split('.');
  const digits = [whole, decimals.join('')].join('.');
  return /\d/.test(digits) ? Number.parseFloat(digits) : null;
}

/** Bank, credit card and investment statements in OFX and QFX files. */
export function parseOfx(
  text: string,
  options: ParseFileOptions = {},
): ParsedFile {
  const root = parseMarkup(text);
  if (findAll(root, 'OFX').length === 0) {
    return {
      kind: 'transactions',
      hasOwnDates: false,
      transactions: [],
      errors: ['This does not look like an OFX file'],
    };
  }
  const transactions = findAll(root, 'STMTTRN').map(
    (element): ImportedTransaction => {
      const written = textAt(element, 'TRNAMT') ?? '';
      const amount = parseOfxAmount(written);
      const posted = textAt(element, 'DTPOSTED') ?? '';
      const day = [
        posted.slice(0, 4),
        posted.slice(4, 6),
        posted.slice(6, 8),
      ].join('-');
      return {
        date: isDay(day) ? day : posted,
        amount,
        ...(amount === null && { amountText: written }),
        ...payeeAndNotes(
          textAt(element, 'NAME') ?? textAt(element, 'PAYEE', 'NAME'),
          textAt(element, 'MEMO'),
          options,
          options.fallbackMissingPayeeToMemo ?? true,
        ),
        category: null,
        imported_id: textAt(element, 'FITID'),
      };
    },
  );
  return { kind: 'transactions', hasOwnDates: false, transactions, errors: [] };
}
