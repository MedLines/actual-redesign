import type { Account, BankSyncStatus } from '../../types';
import { updateById } from '../collections';
import type { DocumentStore } from '../DocumentStore';

/** Not a step to undo: it is news from the bank and no change by the person. */
export function setBankStatus(
  store: DocumentStore,
  accountId: string,
  bank_sync_status: BankSyncStatus,
): void {
  store.amend(document => ({
    ...document,
    accounts: updateById<Account>(document.accounts, accountId, {
      bank_sync_status,
    }),
  }));
}
