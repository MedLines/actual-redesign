import type { Account } from '../../types';
import type { BudgetDocument } from '../document';

const notLinked = {
  account_id: null,
  account_sync_source: null,
  bankName: null,
  mask: null,
  balance_current: null,
  last_sync: null,
  bank_sync_status: null,
} satisfies Partial<Account>;

/** The same budget with no account linked to a bank. */
export function withoutBanks(document: BudgetDocument): BudgetDocument {
  if (document.accounts.every(account => account.account_sync_source === null))
    return document;
  return {
    ...document,
    accounts: document.accounts.map(account => ({ ...account, ...notLinked })),
  };
}
