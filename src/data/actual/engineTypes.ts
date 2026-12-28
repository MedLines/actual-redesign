import type {
  AccountGroup,
  BankSyncProvider,
  BankSyncStatus,
  Category,
  ConditionsOp,
  Note,
  Payee,
  RuleStage,
  Tag,
  Transaction,
} from '../types';

/** The rows of a budget as Actual's queries give them, with what is read of each. */
export type EngineCondition = {
  field: string;
  op: string;
  value: unknown;
  options?: unknown;
  /** What kind of value it is, which the field already says. */
  type?: string;
};

export type EngineAction = {
  op: string;
  value: unknown;
  /** `null` for an action that is not about a field. */
  field?: string | null;
  options?: unknown;
  type?: string;
};

export type EngineRule = {
  id: string;
  stage: RuleStage;
  conditionsOp: ConditionsOp;
  conditions: EngineCondition[];
  actions: EngineAction[];
};

type AccountRow = {
  id: string;
  name: string;
  offbudget: boolean;
  closed: boolean;
  account_group_id: string | null;
  last_reconciled: string | null;
  account_sync_source: BankSyncProvider | null;
  bank_sync_status: BankSyncStatus | null;
};

type CategoryGroupRow = Pick<Category, 'id' | 'name' | 'is_income' | 'hidden'>;

type CategoryRow = CategoryGroupRow & {
  group: string;
  /** The templates of the category as JSON. */
  goal_def: string | null;
};

type TransactionRow = Omit<Transaction, 'subtransactions' | 'error'>;

type ScheduleRow = {
  id: string;
  name: string | null;
  rule: string;
  next_date: string | null;
  completed: boolean;
  posts_transaction: boolean;
  custom_upcoming_length: string | null;
  _date: string | { start: string } | null;
};

export type BudgetRow = {
  /** `202612` */
  month: number;
  category: string;
  amount: number | null;
  carryover: number | boolean | null;
  goal: number | null;
  /** 1 when `goal` is what to save up to, and not what this month needs. */
  long_goal: number | null;
};

type FilterRow = {
  id: string;
  name: string | null;
  conditions: EngineCondition[] | null;
  conditions_op: ConditionsOp | null;
};

/** In Actual's own code this is `CustomReportData`. */
export type ReportRow = FilterRow & {
  start_date: string;
  end_date: string;
  date_static: Flag;
  date_range: string | null;
  mode: string;
  group_by: string;
  interval: string;
  balance_type: string;
  sort_by: string | null;
  show_empty: Flag;
  show_offbudget: Flag;
  show_hidden: Flag;
  include_current: Flag;
  show_uncategorized: Flag;
  trim_intervals: Flag;
  show_trend_lines: Flag;
  graph_type: string;
  metadata: Record<string, unknown> | null;
};

type Flag = number | boolean | null;

export type WidgetRow = {
  id: string;
  dashboard_page_id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  meta: Record<string, unknown> | null;
};

export type EngineTag = Pick<Tag, 'id' | 'tag'> &
  Partial<Omit<Tag, 'id' | 'tag'>>;

export type EngineTables = {
  account_groups: AccountGroup;
  accounts: AccountRow;
  categories: CategoryRow;
  category_groups: CategoryGroupRow;
  custom_reports: ReportRow;
  dashboard: WidgetRow;
  dashboard_pages: { id: string; name: string };
  notes: Note;
  payees: Payee;
  preferences: { id: string; value: string | null };
  reflect_budgets: BudgetRow;
  schedules: ScheduleRow;
  transaction_filters: FilterRow;
  transactions: TransactionRow;
  zero_budgets: BudgetRow;
};

type EngineCategoryMonth = Category & {
  budgeted?: number;
  spent?: number;
  received?: number;
  balance?: number;
  carryover?: boolean;
};

/** What `getBudgetMonth` gives. A tracking budget leaves some totals at 0. */
export type EngineBudgetMonth = {
  month: string;
  incomeAvailable: number;
  lastMonthOverspent: number;
  forNextMonth: number;
  totalBudgeted: number;
  toBudget: number;
  fromLastMonth: number;
  totalIncome: number;
  totalSpent: number;
  totalBalance: number;
  categoryGroups: (Omit<EngineCategoryMonth, 'group_id' | 'carryover'> & {
    categories: EngineCategoryMonth[];
  })[];
};
