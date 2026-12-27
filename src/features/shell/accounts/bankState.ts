import type { Account, BankSyncStatus } from '@/data';

const fine: ReadonlySet<BankSyncStatus> = new Set([
  'ok',
  'pending',
  'sync-requested',
]);

/** Whether the last sync with the bank did not work. */
export function needsAttention({
  closed,
  account_sync_source,
  bank_sync_status,
}: Account): boolean {
  return (
    !closed &&
    account_sync_source !== null &&
    bank_sync_status !== null &&
    !fine.has(bank_sync_status)
  );
}
