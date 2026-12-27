import type { Account, CategoryGroup, Payee, Transaction } from '../types';

import type { Currency } from '@/lib/currencies';
import { toUnits } from '@/lib/money';

const BYTE_ORDER_MARK = '\uFEFF';

type ExportOptions = {
  currency: Pick<Currency, 'decimalPlaces'>;
  accounts: readonly Account[];
  payees: readonly Payee[];
  categoryGroups: readonly CategoryGroup[];
};

const header = [
  'Account',
  'Date',
  'Payee',
  'Notes',
  'Category_Group',
  'Category',
  'Amount',
  'Split_Amount',
  'Cleared',
];

/** Quotes what needs it, and keeps spreadsheets from running it as a formula. */
function toCell(value: string | number): string {
  const text =
    typeof value === 'string' && /^[=+\-@\t\r]/.test(value)
      ? `'${value}`
      : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function clearedState({ cleared, reconciled }: Transaction): string {
  if (reconciled) return 'Reconciled';
  return cleared ? 'Cleared' : 'Not cleared';
}

/**
 * The transactions as CSV, with a line for each part of a split. Has the columns
 * of Actual's packages/loot-core/src/server/transactions/export/export-to-csv.ts.
 */
export function exportTransactions(
  transactions: readonly Transaction[],
  { accounts, payees, categoryGroups, currency }: ExportOptions,
): string {
  const accountNames = new Map(accounts.map(({ id, name }) => [id, name]));
  const payeeNames = new Map(payees.map(({ id, name }) => [id, name]));
  const categoryNames = new Map(
    categoryGroups.flatMap(({ name: group, categories }) =>
      categories.map(({ id, name }) => [id, { group, name }]),
    ),
  );
  const toLine = (transaction: Transaction, note: string): string => {
    const { account, date, payee, category, notes, amount } = transaction;
    const isParent = transaction.subtransactions.length > 0;
    const names = categoryNames.get(category ?? '');
    const units = toUnits(amount, currency);
    return [
      accountNames.get(account) ?? '',
      date,
      payeeNames.get(payee ?? '') ?? '',
      note + (notes ?? ''),
      names?.group ?? '',
      names?.name ?? '',
      isParent ? 0 : units,
      isParent ? units : 0,
      clearedState(transaction),
    ]
      .map(toCell)
      .join(',');
  };

  const lines = transactions.flatMap(transaction => {
    const parts = transaction.subtransactions;
    if (parts.length === 0) return [toLine(transaction, '')];
    return [
      toLine(transaction, `(SPLIT INTO ${parts.length}) `),
      ...parts.map((part, index) =>
        toLine(part, `(SPLIT ${index + 1} OF ${parts.length}) `),
      ),
    ];
  });
  return `${BYTE_ORDER_MARK}${[header.join(','), ...lines].join('\n')}\n`;
}
