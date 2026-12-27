import type {
  Account,
  AccountGroup,
  AccountUpdate,
  ImportCandidate,
  ImportTransactionsOptions,
  ImportTransactionsResult,
  NewAccount,
} from '../types';

export interface AccountSource {
  getAccounts(): Promise<Account[]>;
  /** The first balance is a transaction from the payee Starting Balance. */
  createAccount(account: NewAccount, initialBalance?: number): Promise<string>;
  updateAccount(id: string, fields: AccountUpdate): Promise<void>;
  /**
   * An account without transactions is deleted instead. A balance that is not
   * zero has to go to another account, with a category when only one of the two
   * is on budget.
   */
  closeAccount(
    id: string,
    transferAccountId?: string,
    transferCategoryId?: string,
  ): Promise<void>;
  reopenAccount(id: string): Promise<void>;
  /** Deletes the account with every transaction in it. */
  deleteAccount(id: string): Promise<void>;
  /** The balance at the end of the day `cutoff`, or of everything. */
  getAccountBalance(id: string, cutoff?: string): Promise<number>;

  getAccountGroups(): Promise<AccountGroup[]>;
  createAccountGroup(group: Omit<AccountGroup, 'id'>): Promise<string>;
  updateAccountGroup(
    id: string,
    fields: Partial<Omit<AccountGroup, 'id'>>,
  ): Promise<void>;
  /** Its accounts stay, without a group. */
  deleteAccountGroup(id: string): Promise<void>;

  // Not in @actual-app/api yet

  /** Makes an account out of a file: `createAccount` and `importTransactions` as one step. */
  createAccountWithTransactions(
    account: NewAccount,
    transactions: ImportCandidate[],
    options?: Omit<ImportTransactionsOptions, 'dryRun'>,
  ): Promise<ImportTransactionsResult & { accountId: string }>;
  /** Puts the account before `targetId`, or last when that is `null`. */
  moveAccount(
    id: string,
    targetId: string | null,
    accountGroupId?: string | null,
  ): Promise<void>;
  moveAccountGroup(id: string, targetId: string | null): Promise<void>;
  /**
   * Adds a transaction for what is missing between the cleared balance and the
   * statement, then locks every cleared transaction.
   */
  reconcileAccount(id: string, statementBalance: number): Promise<void>;
}
