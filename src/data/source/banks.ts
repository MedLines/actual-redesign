import type {
  Bank,
  BankAuthorization,
  BankProviderStatus,
  BankSyncProvider,
  BankSyncResult,
  ExternalAccount,
} from '../types';

export type NewLinkedAccount = {
  offbudget: boolean;
  /** Nothing older is brought in. As far back as the bank goes unless given. */
  startingDate?: string;
  /** What makes the balance the one the bank has unless given. */
  startingBalance?: number;
};

export type LinkTarget =
  | { accountId: string }
  | { newAccount: NewLinkedAccount };

export interface BankSource {
  /** Tries one account again, or syncs every linked one. */
  runBankSync(options?: { accountId?: string }): Promise<BankSyncResult>;

  // Not in @actual-app/api yet

  getBankProviders(): Promise<BankProviderStatus[]>;
  configureBankProvider(
    provider: BankSyncProvider,
    credentials: Record<string, string>,
  ): Promise<void>;
  resetBankProvider(provider: BankSyncProvider): Promise<void>;
  /** `country` is a two-letter code, for providers that need one. */
  getBanks(provider: BankSyncProvider, country?: string): Promise<Bank[]>;
  startBankAuthorization(
    provider: BankSyncProvider,
    bankId: string,
  ): Promise<BankAuthorization>;
  /** The accounts that can be linked, after access was given. */
  getExternalAccounts(
    provider: BankSyncProvider,
    requisitionId?: string,
  ): Promise<ExternalAccount[]>;
  /** Links the account and gets its transactions. Returns the account's id. */
  linkAccount(
    provider: BankSyncProvider,
    externalAccount: ExternalAccount,
    target: LinkTarget,
  ): Promise<string>;
  unlinkAccount(accountId: string): Promise<void>;
}
