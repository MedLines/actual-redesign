import type {
  ImportedTransaction,
  ParsedFile,
  ParseFileOptions,
} from '../types';

import { payeeAndNotes } from './payeeAndNotes';

import { parseLooseAmount } from '@/lib/money';

type Entry = Partial<
  Record<'date' | 'amount' | 'memo' | 'payee' | 'category', string>
>;

const invalidFile: ParsedFile = {
  kind: 'transactions',
  hasOwnDates: true,
  transactions: [],
  errors: ['This does not look like a QIF file'],
};

/** Codes that Actual reads over: check numbers, addresses and split parts. */
const ignoredCodes = 'UNACSE$%';

function toTransaction(
  entry: Entry,
  options: ParseFileOptions,
): ImportedTransaction[] {
  if (Object.keys(entry).length === 0) return [];
  const { date = '', amount: written = '', payee, memo, category } = entry;
  const amount = parseLooseAmount(written);
  return [
    {
      date,
      amount,
      ...(amount === null && { amountText: written }),
      ...payeeAndNotes(
        payee?.replaceAll('&amp;', '&') ?? null,
        memo ?? null,
        options,
        options.swapPayeeAndMemo ?? false,
      ),
      // `Food:Groceries` is a category and what it is part of.
      category: category?.split(':').at(-1) || null,
      imported_id: null,
    },
  ];
}

/** Follows qif2json in Actual's server/transactions/import/qif2json.ts. */
export function parseQif(
  text: string,
  options: ParseFileOptions = {},
): ParsedFile {
  const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
  if (!/^!Type:\S+/.test(lines[0] ?? '')) return invalidFile;

  const transactions: ImportedTransaction[] = [];
  let entry: Entry = {};
  for (const line of lines.slice(1)) {
    const code = line.charAt(0);
    const value = line.slice(1).trim();
    switch (code) {
      case '^':
        transactions.push(...toTransaction(entry, options));
        entry = {};
        break;
      case 'D':
        entry.date = value;
        break;
      case 'T':
        entry.amount = value;
        break;
      case 'M':
        entry.memo = value;
        break;
      case 'P':
        entry.payee = value;
        break;
      case 'L':
        entry.category = value;
        break;
      default:
        if (!ignoredCodes.includes(code)) return invalidFile;
    }
  }
  transactions.push(...toTransaction(entry, options));
  return { kind: 'transactions', hasOwnDates: true, transactions, errors: [] };
}
