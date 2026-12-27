import type { ImportFile } from '../../types';
import type { BudgetDocument } from '../document';
import { joinSplits, namedPayees } from '../lookups';

import { getCurrency } from '@/lib/currencies';
import { addDays } from '@/lib/dates';
import { toUnits } from '@/lib/money';

const KNOWN_COUNT = 6;

const fresh = [
  { daysAgo: 0, payee: 'SHELL 7781', memo: 'Pump 4', amount: -5240 },
  { daysAgo: 0, payee: 'STADT BAKERY 17', memo: '', amount: -640 },
  { daysAgo: 1, payee: 'KIOSK 9 HBF 0312', memo: '', amount: -480 },
  { daysAgo: 1, payee: 'LIDL SAGT DANKT', memo: 'Card 2210', amount: -3126 },
  { daysAgo: 2, payee: 'City Transit', memo: 'Zone A', amount: -1200 },
  { daysAgo: 3, payee: 'Juniper Studio', memo: 'Invoice 115', amount: 18000 },
  { daysAgo: 4, payee: 'CANTEEN', memo: '', amount: -750 },
] as const;

const quoted = (cell: string) => `"${cell.replaceAll('"', '""')}"`;

/**
 * A file to try the import with. Some of its lines are in the account already,
 * and one cannot be read.
 */
export function sampleImportFile(
  document: BudgetDocument,
  accountId: string | null,
  today: string,
): ImportFile {
  const { accounts, preferences, transactions } = document;
  const account = accountId ?? accounts[0]?.id;
  const currency = getCurrency(preferences.defaultCurrencyCode ?? '');
  const written = (amount: number) =>
    toUnits(amount, currency).toFixed(currency.decimalPlaces);
  const payeeNames = new Map(
    namedPayees(document).map(({ id, name }) => [id, name]),
  );
  const known = joinSplits(transactions)
    .filter(row => row.account === account)
    .filter(row => row.transfer_id === null && !row.is_parent)
    .slice(0, KNOWN_COUNT)
    .map((row, index) => [
      row.date,
      (payeeNames.get(row.payee ?? '') ?? '').toUpperCase(),
      index === 1 ? 'Card 2210' : '',
      written(row.amount),
    ]);
  const added = fresh.map(({ daysAgo, payee, memo, amount }) => [
    addDays(today, -daysAgo),
    payee,
    memo,
    written(amount),
  ]);
  const rows = [
    ['Date', 'Description', 'Memo', 'Amount'],
    ...[...known, ...added].toSorted(([a = ''], [b = '']) =>
      b.localeCompare(a),
    ),
    ['pending', 'HOTEL HOLD', '', written(-9000)],
  ];
  const text = rows.map(cells => cells.map(quoted).join(',')).join('\n');
  return { name: 'december.csv', bytes: new TextEncoder().encode(text) };
}
