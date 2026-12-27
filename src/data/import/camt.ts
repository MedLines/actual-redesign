import type {
  ImportedTransaction,
  ParsedFile,
  ParseFileOptions,
} from '../types';

import {
  findAll,
  findPath,
  type MarkupElement,
  parseMarkup,
  textAt,
} from './markup';
import { payeeAndNotes } from './payeeAndNotes';

function dateOf(entry: MarkupElement): string {
  // The value date is when the money counts, the booking date when it is seen.
  for (const kind of ['ValDt', 'BookgDt']) {
    const date = textAt(entry, kind, 'DtTm') ?? textAt(entry, kind, 'Dt');
    // A time zone can follow the day.
    if (date) return date.slice(0, 10);
  }
  return '';
}

const amountTextOf = (element: MarkupElement | undefined): string =>
  textAt(element, 'Amt') ?? textAt(element, 'AmtDtls', 'TxAmt', 'Amt') ?? '';

function amountOf(
  element: MarkupElement | undefined,
  isDebit: boolean,
): number | null {
  const amount = Number.parseFloat(amountTextOf(element));
  if (Number.isNaN(amount)) return null;
  return isDebit ? -amount : amount;
}

function readTransaction(
  entry: MarkupElement,
  detail: MarkupElement | undefined,
  amount: number | null,
  isDebit: boolean,
  options: ParseFileOptions,
): ImportedTransaction {
  const party = findPath(detail, 'RltdPties', isDebit ? 'Cdtr' : 'Dbtr');
  const info = textAt(entry, 'AddtlNtryInf');
  const payee = textAt(party, 'Nm') ?? textAt(party, 'Pty', 'Nm') ?? info;
  const remittance = findAll(detail ?? entry, 'Ustrd')
    .map(({ text }) => text)
    .join(' ');
  const reference = payee ? null : textAt(entry, 'NtryRef');
  const notes = remittance || (info === payee ? null : info) || reference;
  return {
    date: dateOf(entry),
    amount,
    ...(amount === null && { amountText: amountTextOf(entry) }),
    ...payeeAndNotes(
      payee,
      notes && payee?.includes(notes) ? null : notes,
      options,
      false,
    ),
    category: null,
    imported_id:
      textAt(detail, 'Refs', 'AcctSvcrRef') ?? textAt(entry, 'AcctSvcrRef'),
  };
}

/**
 * Bank statements in the ISO 20022 formats camt.052, camt.053 and camt.054. A
 * batch becomes its payments when each of them has its own amount.
 */
export function parseCamt(
  text: string,
  options: ParseFileOptions = {},
): ParsedFile {
  const root = parseMarkup(text);
  const entries = findAll(root, 'Ntry');
  if (entries.length === 0 && findAll(root, 'Document').length === 0) {
    return {
      kind: 'transactions',
      hasOwnDates: false,
      transactions: [],
      errors: ['This does not look like a CAMT file'],
    };
  }
  const transactions = entries.flatMap(entry => {
    const isDebit = textAt(entry, 'CdtDbtInd') === 'DBIT';
    const details = findAll(entry, 'TxDtls');
    const amounts = details.map(detail => amountOf(detail, isDebit));
    const isBatch = details.length > 1 && !amounts.includes(null);
    return isBatch
      ? details.map((detail, index) =>
          readTransaction(
            entry,
            detail,
            amounts[index] ?? null,
            isDebit,
            options,
          ),
        )
      : [
          readTransaction(
            entry,
            details[0],
            amountOf(entry, isDebit),
            isDebit,
            options,
          ),
        ];
  });
  return { kind: 'transactions', hasOwnDates: false, transactions, errors: [] };
}
