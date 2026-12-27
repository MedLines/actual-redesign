import type {
  AddTransactionsOptions,
  ImportCandidate,
  ImportFile,
  ImportTransactionsOptions,
  ImportTransactionsResult,
  NewTransaction,
  RepairedTransactions,
  RuleTest,
  Transaction,
  TransactionUpdate,
} from '../types';

export type TransactionChanges = {
  updated?: (TransactionUpdate & { id: string })[];
  deleted?: string[];
};

export interface TransactionSource {
  /** Newest first, with the parts of a split inside it. */
  getTransactions(
    accountId?: string,
    startDate?: string,
    endDate?: string,
  ): Promise<Transaction[]>;
  /** Runs the rules unless told not to, creates missing payees and pays matching schedules. */
  addTransactions(
    accountId: string,
    transactions: NewTransaction[],
    options?: AddTransactionsOptions,
  ): Promise<string[]>;
  /** Like adding, but first looks for the same transactions in the account. */
  importTransactions(
    accountId: string,
    transactions: ImportCandidate[],
    options?: ImportTransactionsOptions,
  ): Promise<ImportTransactionsResult>;
  updateTransaction(id: string, fields: TransactionUpdate): Promise<void>;
  /** Deleting one half of a transfer deletes the other. */
  deleteTransaction(id: string): Promise<void>;
  /** Makes one of two transactions with the same account and amount. */
  mergeTransactions(ids: [string, string]): Promise<string>;

  // Not in @actual-app/api yet

  /** Many changes as one step. Learns categories when the budget does. */
  batchUpdateTransactions(changes: TransactionChanges): Promise<void>;
  duplicateTransactions(ids: string[]): Promise<string[]>;
  /** Turns two opposite transactions of different accounts into a transfer. */
  linkAsTransfer(ids: [string, string]): Promise<void>;
  /**
   * Joins transactions of one day and account into a new split, which it
   * returns. They stay who they are, and so do the other halves of transfers.
   */
  makeSplitTransaction(ids: string[]): Promise<string>;
  /** Makes the parts of splits transactions of their own. Returns the parts. */
  unsplitTransactions(ids: string[]): Promise<string[]>;
  /**
   * Runs all rules on transactions that exist and does everything they say.
   * Returns the ones that changed.
   */
  applyRules(ids: string[]): Promise<string[]>;
  /** A file to try the import with. Only a source with sample budgets has it. */
  getSampleImportFile?(accountId: string | null): Promise<ImportFile>;
  repairTransactions(): Promise<RepairedTransactions>;
  /** What the rules would make of a transaction that is still being typed. */
  runRules(
    accountId: string,
    transaction: NewTransaction,
  ): Promise<NewTransaction>;
  /** Like `runRules`, and says which rules ran. */
  testRules(accountId: string, transaction: NewTransaction): Promise<RuleTest>;
}
