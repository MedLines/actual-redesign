import type {
  Category,
  ImportCandidate,
  ImportedTransaction,
  ImportRow,
  ImportSettings,
  ParsedFile,
} from '../types';

import { guessDateFormat, parseImportDate } from './importDates';
import { guessMapping, mappingFits } from './importMapping';

import type { Currency } from '@/lib/currencies';
import { isDay } from '@/lib/dates';
import { parseLooseAmount, toCents } from '@/lib/money';

/** What the budget adds to the file. */
export type ImportContext = {
  categories: readonly Pick<Category, 'id' | 'name'>[];
  currency: Pick<Currency, 'decimalPlaces'>;
};

export type ImportProblem = { row: number; field: 'date' | 'amount' };

export type ImportCandidates = {
  candidates: ImportCandidate[];
  /** Rows that were left out. Numbered from 0. */
  problems: ImportProblem[];
};

export const defaultImportSettings: ImportSettings = {
  fileOptions: { hasHeaderRow: true },
  mapping: null,
  dateFormat: null,
  amountMode: 'single',
  outValue: '',
  flipAmount: false,
  multiplier: 1,
  reimportDeleted: true,
  importNotes: true,
};

/** Fills in what was not chosen yet, or does not fit this file. */
export function completeSettings(
  file: ParsedFile,
  settings: ImportSettings,
): ImportSettings {
  if (file.kind === 'transactions') {
    const dates = file.transactions.map(({ date }) => date);
    return {
      ...settings,
      dateFormat: file.hasOwnDates
        ? (settings.dateFormat ?? guessDateFormat(dates))
        : null,
    };
  }
  const { columns, rows } = file;
  const remembered =
    settings.mapping && mappingFits(settings.mapping, columns)
      ? settings.mapping
      : null;
  const mapping = remembered ?? guessMapping(columns, rows);
  const dates = rows.map(row => row[mapping.date ?? ''] ?? '');
  const isSplit = mapping.amount === null && mapping.outflow !== null;
  return {
    ...settings,
    mapping,
    amountMode: remembered || !isSplit ? settings.amountMode : 'split',
    dateFormat: (remembered && settings.dateFormat) ?? guessDateFormat(dates),
  };
}

/** The signed amount of a row in whole units, before flipping. */
function amountOf(row: ImportRow, settings: ImportSettings): number | null {
  const { mapping, amountMode, outValue } = settings;
  const read = (column: string | null | undefined) =>
    parseLooseAmount(row[column ?? ''] ?? '');
  if (amountMode === 'split') {
    // A row with both is money out, the way Actual reads it.
    const out = read(mapping?.outflow);
    if (out) return -Math.abs(out);
    const into = read(mapping?.inflow);
    return into === null ? out : Math.abs(into);
  }
  const amount = read(mapping?.amount);
  if (amount === null || amountMode === 'single') return amount;
  const isOut = row[mapping?.inOut ?? ''] === outValue;
  return isOut ? -Math.abs(amount) : Math.abs(amount);
}

function fromRow(
  row: ImportRow,
  settings: ImportSettings,
): ImportedTransaction {
  const { mapping } = settings;
  const textOf = (column: string | null | undefined) =>
    row[column ?? '']?.trim() || null;
  const payee = textOf(mapping?.payee);
  return {
    date: textOf(mapping?.date) ?? '',
    amount: amountOf(row, settings),
    payee_name: payee,
    imported_payee: payee,
    notes: textOf(mapping?.notes),
    category: textOf(mapping?.category),
    imported_id: null,
  };
}

/**
 * Turns what a file holds into transactions that can be imported. Amounts get
 * the decimals of the budget's currency, where Actual always takes two.
 */
export function importCandidates(
  file: ParsedFile,
  settings: ImportSettings,
  { categories, currency }: ImportContext,
): ImportCandidates {
  const { dateFormat, flipAmount, multiplier, importNotes } = settings;
  const categoryIds = new Map(categories.map(({ id, name }) => [name, id]));
  const found =
    file.kind === 'rows'
      ? file.rows.map(row => fromRow(row, settings))
      : file.transactions;
  const readsDates = file.kind === 'rows' || file.hasOwnDates;
  const candidates: ImportCandidate[] = [];
  const problems: ImportProblem[] = [];

  found.forEach((transaction, row) => {
    const {
      date: written,
      amount,
      amountText: _amountText,
      category,
      notes,
      ...rest
    } = transaction;
    if (amount === null) {
      problems.push({ row, field: 'amount' });
      return;
    }
    const date =
      readsDates && dateFormat ? parseImportDate(written, dateFormat) : written;
    if (!date || !isDay(date)) {
      problems.push({ row, field: 'date' });
      return;
    }
    candidates.push({
      ...rest,
      date,
      amount: toCents(amount * multiplier * (flipAmount ? -1 : 1), currency),
      category: categoryIds.get(category ?? '') ?? null,
      notes: importNotes ? notes : null,
    });
  });
  return { candidates, problems };
}
