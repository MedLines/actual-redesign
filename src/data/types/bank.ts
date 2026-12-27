import type { BankSyncProvider, BankSyncStatus } from './account';

export type BankProviderStatus = {
  provider: BankSyncProvider;
  configured: boolean;
  /** Whether a country has to be picked before the list of banks. */
  needsCountry: boolean;
  /** The names of the keys the provider asks for. */
  credentials: string[];
};

export type Bank = {
  id: string;
  name: string;
};

/** An account at the bank that can be linked to an account in the budget. */
export type ExternalAccount = {
  id: string;
  name: string;
  bankName: string;
  mask: string | null;
  balance: number;
};

/** A bank waiting for the person to give access on its own page. */
export type BankAuthorization = {
  requisitionId: string;
  /** `null` when the bank gives access without a page to sign in on. */
  link: string | null;
};

/** What the last sync of an account can have run into. */
export type BankSyncProblem = Exclude<
  BankSyncStatus,
  'ok' | 'pending' | 'sync-requested'
>;

export type BankSyncError = {
  accountId: string;
  type: BankSyncProblem;
  message: string;
};

export type BankSyncResult = {
  newTransactions: string[];
  matchedTransactions: string[];
  updatedAccounts: string[];
  errors: BankSyncError[];
};

/** The names of the bank's own fields that fill the ones of a transaction. */
export type BankFields = {
  date: string;
  payee: string;
  notes: string;
};

/** Money out and money in are filled in their own way. */
export type BankFieldMapping = {
  payment: BankFields;
  deposit: BankFields;
};
