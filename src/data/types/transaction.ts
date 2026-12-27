/** The parts of a split transaction do not add up to its amount. */
export type SplitTransactionError = {
  type: 'SplitTransactionError';
  version: 1;
  /** What is still missing from the parts. */
  difference: number;
};

export type Transaction = {
  id: string;
  account: string;
  /** `2026-12-26` */
  date: string;
  /** Whole cents. Negative when money leaves the account. */
  amount: number;
  payee: string | null;
  category: string | null;
  notes: string | null;
  cleared: boolean;
  /** A reconciled transaction is locked. */
  reconciled: boolean;
  /** The bank's own id, used to avoid duplicates. */
  imported_id: string | null;
  /** The payee as the bank wrote it. */
  imported_payee: string | null;
  /** The other half of a transfer. */
  transfer_id: string | null;
  schedule: string | null;
  starting_balance_flag: boolean;
  /** Within a day, the highest comes first. */
  sort_order: number;
  is_parent: boolean;
  is_child: boolean;
  parent_id: string | null;
  /** The parts of a split transaction, empty for any other transaction. */
  subtransactions: Transaction[];
  error: SplitTransactionError | null;
};

export type NewSubtransaction = Pick<Transaction, 'amount'> &
  Partial<Pick<Transaction, 'category' | 'payee' | 'notes'>>;

export type NewTransaction = Pick<Transaction, 'date' | 'amount'> &
  Partial<
    Pick<
      Transaction,
      | 'payee'
      | 'category'
      | 'notes'
      | 'cleared'
      | 'imported_id'
      | 'imported_payee'
      | 'schedule'
    >
  > & {
    /** Finds or creates the payee with this name when `payee` is not given. */
    payee_name?: string | null;
    subtransactions?: NewSubtransaction[];
  };

/** A part keeps its `id` when it is an existing part of the transaction. */
export type SubtransactionUpdate = NewSubtransaction & { id?: string };

export type TransactionUpdate = Partial<
  Pick<
    Transaction,
    | 'account'
    | 'date'
    | 'amount'
    | 'payee'
    | 'category'
    | 'notes'
    | 'cleared'
    | 'reconciled'
    | 'schedule'
    | 'sort_order'
  >
> & {
  payee_name?: string | null;
  /** Replaces every part. An empty list makes the transaction whole again. */
  subtransactions?: SubtransactionUpdate[];
};

/** What was put right, and what only the person can put right. */
export type RepairedTransactions = {
  /** Splits with a part that had lost its payee, state or parent. */
  splits: number;
  /** Transfers inside the budget that had a category. */
  transfers: number;
  /** The splits whose parts do not add up to their amount. */
  unbalanced: string[];
};

export type AddTransactionsOptions = {
  /** Remember the categories used here as rules. */
  learnCategories?: boolean;
  /** Create the other half of transfers. On unless switched off. */
  runTransfers?: boolean;
  /**
   * On unless switched off, for a form that ran the rules while it was filled
   * in. Then the transaction is added as it is. Not in `@actual-app/api`.
   */
  runRules?: boolean;
};
