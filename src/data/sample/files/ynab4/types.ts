/** What is read from the `Budget.yfull` file of a YNAB 4 budget. */
export type Ynab4Budget = {
  accounts: Ynab4Account[];
  masterCategories: Ynab4MasterCategory[];
  payees: Ynab4Payee[];
  transactions: Ynab4Transaction[];
  scheduledTransactions?: Ynab4Entity[] | null;
  monthlyBudgets: Ynab4MonthlyBudget[];
};

type Ynab4Entity = { entityId: string; isTombstone?: boolean };

export type Ynab4Account = Ynab4Entity & {
  accountName: string;
  onBudget: boolean;
  hidden: boolean;
  sortableIndex: number;
};

type Ynab4Category = Ynab4Entity & {
  name: string;
  note?: string | null;
  sortableIndex: number;
};

export type Ynab4MasterCategory = Ynab4Category & {
  /** `OUTFLOW` for groups of expenses. */
  type: string;
  subCategories?: Ynab4Category[] | null;
};

export type Ynab4Payee = Ynab4Entity & {
  name: string;
  /** Set for the payee that stands for an account. */
  targetAccountId?: string | null;
  renameConditions?: Ynab4Entity[] | null;
};

export type Ynab4SubTransaction = Ynab4Entity & {
  /** In whole units, `-12.5`. */
  amount: number;
  categoryId?: string | null;
  payeeId?: string | null;
  memo?: string | null;
  targetAccountId?: string | null;
  transferTransactionId?: string | null;
};

export type Ynab4Transaction = Ynab4SubTransaction & {
  accountId: string;
  date: string;
  /** `Cleared`, `Uncleared` or `Reconciled`. */
  cleared: string;
  subTransactions?: Ynab4SubTransaction[] | null;
};

export type Ynab4CategoryBudget = {
  categoryId: string;
  budgeted: number;
  note?: string | null;
  /** `Confined` keeps overspending in the category, `AffectsBuffer` does not. */
  overspendingHandling?: string | null;
  isTombstone?: boolean;
};

export type Ynab4MonthlyBudget = {
  /** The first day of the month. */
  month: string;
  note?: string | null;
  monthlySubCategoryBudgets: Ynab4CategoryBudget[];
};
