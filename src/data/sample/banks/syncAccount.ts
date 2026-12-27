import { readBankFieldMapping } from '../../banks/bankFieldMapping';
import type { ImportCandidate } from '../../types';
import { accountBalance } from '../accounts/accountBalance';
import { updateById } from '../collections';
import type { BudgetDocument } from '../document';
import { importTransactions } from '../transactions/importTransactions';

import { bankFeed, type BankTransaction } from './bankFeed';

type Synced = {
  document: BudgetDocument;
  added: string[];
  updated: string[];
};

/** A bank is asked for nothing older than what the account starts with. */
function firstDay(
  { transactions }: BudgetDocument,
  accountId: string,
): string | undefined {
  return transactions
    .filter(({ account }) => account === accountId)
    .map(({ date }) => date)
    .sort()[0];
}

/** Fills the fields the way `normalizeBankSyncTransactions` does in Actual. */
function toCandidate(
  { id, amount, booked, fields }: BankTransaction,
  mapping: ReturnType<typeof readBankFieldMapping>,
  importNotes: boolean,
): ImportCandidate {
  const chosen = mapping[amount <= 0 ? 'payment' : 'deposit'];
  const payee = fields[chosen.payee] ?? fields.payeeName ?? '';
  const notes = importNotes ? fields[chosen.notes] : undefined;
  return {
    date: fields[chosen.date] ?? fields.date ?? '',
    amount,
    payee_name: payee,
    imported_payee: payee,
    imported_id: id,
    // A `#` from the bank is text and not the start of a tag.
    notes: notes?.trim().replaceAll('#', '##') ?? null,
    cleared: booked,
  };
}

/** Brings in what the bank has, the way the account's sync settings ask. */
export function syncAccount(
  document: BudgetDocument,
  accountId: string,
  today: string,
  syncedAt: number,
): Synced {
  const { preferences } = document;
  const isOn = (setting: 'pending' | 'notes' | 'transactions') =>
    preferences[`sync-import-${setting}-${accountId}`] !== 'false';
  const mapping = readBankFieldMapping(
    preferences[`custom-sync-mappings-${accountId}`],
  );
  const since = firstDay(document, accountId) ?? '';
  const candidates = isOn('transactions')
    ? bankFeed(accountId, today)
        .filter(({ booked }) => booked || isOn('pending'))
        .filter(({ fields }) => (fields.date ?? '') >= since)
        .map(transaction => toCandidate(transaction, mapping, isOn('notes')))
    : [];
  const { document: imported, result } = importTransactions(
    document,
    accountId,
    candidates,
    {},
    {
      strictIdChecking: false,
      updateDates: preferences[`sync-update-dates-${accountId}`] === 'true',
    },
  );
  return {
    document: {
      ...imported,
      accounts: updateById(imported.accounts, accountId, {
        last_sync: String(syncedAt),
        bank_sync_status: 'ok',
        balance_current: accountBalance(imported, accountId),
      }),
    },
    added: result.added,
    updated: result.updated,
  };
}
