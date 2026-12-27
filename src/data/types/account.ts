export type AccountGroup = {
  id: string;
  name: string;
};

export type BankSyncProvider =
  | 'goCardless'
  | 'simpleFin'
  | 'pluggyai'
  | 'enableBanking'
  | 'akahu';

export type BankSyncStatus =
  | 'ok'
  | 'pending'
  | 'sync-requested'
  | 'failed'
  | 'reauth-required'
  | 'attention-required'
  | 'rate-limit-exceeded'
  | 'timed-out'
  | 'server-down'
  | 'account-missing'
  | 'not-configured';

export type Account = {
  id: string;
  name: string;
  offbudget: boolean;
  closed: boolean;
  account_group_id: string | null;
  /** Milliseconds since 1970 as text, the way Actual stores it. */
  last_reconciled: string | null;
  /** `null` when the account is not linked to a bank. */
  account_sync_source: BankSyncProvider | null;
  /** The id of the linked account at the bank, as in `ExternalAccount`. */
  account_id: string | null;
  bankName: string | null;
  /** The last digits of the account number, as the bank shows them. */
  mask: string | null;
  /** The balance the bank reported at the last sync. */
  balance_current: number | null;
  /** Milliseconds since 1970 as text. */
  last_sync: string | null;
  bank_sync_status: BankSyncStatus | null;
};

export type NewAccount = {
  name: string;
  offbudget?: boolean;
  account_group_id?: string | null;
};

export type AccountUpdate = Partial<
  Pick<Account, 'name' | 'offbudget' | 'account_group_id' | 'last_reconciled'>
>;
