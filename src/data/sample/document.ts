import type { DataKind } from '../BudgetSource';
import type {
  Account,
  AccountGroup,
  Category,
  CategoryGroup,
  CustomReport,
  DashboardPage,
  DashboardWidget,
  Payee,
  Rule,
  SavingsGoal,
  Schedule,
  SyncedPreferences,
  Tag,
  Transaction,
  TransactionFilter,
} from '../types';

export type StoredCategory = Category & { goal: SavingsGoal | null };

/** Split parts are kept beside their parent and joined when they are read. */
export type StoredTransaction = Omit<Transaction, 'subtransactions' | 'error'>;

/** Payee, account, amount and date of a schedule live in its rule. */
export type StoredSchedule = Pick<
  Schedule,
  | 'id'
  | 'name'
  | 'rule'
  | 'next_date'
  | 'completed'
  | 'posts_transaction'
  | 'custom_upcoming_length'
>;

export type CategoryBudget = { amount: number; carryover: boolean };

/** Budgeted amounts by month and category. */
export type BudgetTable = Readonly<
  Record<string, Readonly<Record<string, CategoryBudget>>>
>;

/** An imported transaction that was deleted, so it is not imported again. */
export type DeletedImport = { account: string; imported_id: string };

/**
 * One budget. It is never changed in place: a write makes a new document that
 * shares what stayed the same, which is what undo and change notices go by.
 * Lists are in the order they are shown.
 */
export type BudgetDocument = {
  readonly accounts: readonly Account[];
  readonly accountGroups: readonly AccountGroup[];
  readonly categoryGroups: readonly Omit<CategoryGroup, 'categories'>[];
  readonly categories: readonly StoredCategory[];
  readonly transactions: readonly StoredTransaction[];
  readonly deletedImports: readonly DeletedImport[];
  readonly payees: readonly Payee[];
  readonly rules: readonly Rule[];
  readonly schedules: readonly StoredSchedule[];
  readonly tags: readonly Tag[];
  readonly notes: Readonly<Record<string, string>>;
  readonly filters: readonly TransactionFilter[];
  readonly reports: readonly CustomReport[];
  readonly dashboardPages: readonly DashboardPage[];
  readonly dashboardWidgets: readonly DashboardWidget[];
  readonly preferences: SyncedPreferences;
  /** Each way of budgeting keeps its own amounts. */
  readonly envelopeBudgets: BudgetTable;
  readonly trackingBudgets: BudgetTable;
  /** Money held for the next month, by month. */
  readonly heldForNextMonth: Readonly<Record<string, number>>;
};

const kinds: Record<keyof BudgetDocument, DataKind> = {
  accounts: 'accounts',
  accountGroups: 'accounts',
  categoryGroups: 'categories',
  categories: 'categories',
  transactions: 'transactions',
  deletedImports: 'transactions',
  payees: 'payees',
  rules: 'rules',
  schedules: 'schedules',
  tags: 'tags',
  notes: 'notes',
  filters: 'filters',
  reports: 'reports',
  dashboardPages: 'dashboards',
  dashboardWidgets: 'dashboards',
  preferences: 'preferences',
  envelopeBudgets: 'budgets',
  trackingBudgets: 'budgets',
  heldForNextMonth: 'budgets',
};

function keysOf<Key extends string>(record: Record<Key, unknown>): Key[] {
  return Object.keys(record) as Key[];
}

export const documentKeys = keysOf(kinds);

export const documentKinds: ReadonlySet<DataKind> = new Set(
  Object.values(kinds),
);

export function changedKinds(
  before: BudgetDocument,
  after: BudgetDocument,
): Set<DataKind> {
  return new Set(
    documentKeys
      .filter(key => before[key] !== after[key])
      .map(key => kinds[key]),
  );
}

export const emptyDocument: BudgetDocument = {
  accounts: [],
  accountGroups: [],
  categoryGroups: [],
  categories: [],
  transactions: [],
  deletedImports: [],
  payees: [],
  rules: [],
  schedules: [],
  tags: [],
  notes: {},
  filters: [],
  reports: [],
  dashboardPages: [],
  dashboardWidgets: [],
  preferences: {},
  envelopeBudgets: {},
  trackingBudgets: {},
  heldForNextMonth: {},
};
