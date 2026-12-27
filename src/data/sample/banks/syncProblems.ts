import type { Account, BankSyncError, BankSyncProblem } from '../../types';

const messages: Record<BankSyncProblem, (bank: string) => string> = {
  'reauth-required': bank => `${bank} wants you to sign in again`,
  'attention-required': bank => `${bank} wants you to sign in there first`,
  'rate-limit-exceeded': bank => `${bank} allows no more syncs today`,
  'timed-out': bank => `${bank} took too long to answer`,
  'server-down': bank => `${bank} could not be reached`,
  'account-missing': bank => `${bank} does not have this account any more`,
  'not-configured': bank => `The keys for ${bank} are missing`,
  failed: bank => `${bank} could not be synced`,
};

/** Problems that can be over by the time one account is tried again. */
const passing: ReadonlySet<BankSyncProblem> = new Set([
  'attention-required',
  'timed-out',
  'server-down',
]);

function isProblem(status: string): status is BankSyncProblem {
  return Object.hasOwn(messages, status);
}

/** Why the pretend bank refuses to sync this account, if it does. */
export function syncErrorOf(
  { id, name, bankName, bank_sync_status: status }: Account,
  isRetry: boolean,
): BankSyncError | null {
  if (status === null || !isProblem(status)) return null;
  if (isRetry && passing.has(status)) return null;
  const message = messages[status](bankName ?? name);
  return { accountId: id, type: status, message };
}
