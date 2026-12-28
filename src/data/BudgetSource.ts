import type { AccountSource } from './source/accounts';
import type { BankSource } from './source/banks';
import type { BudgetMonthSource } from './source/budget';
import type { CategorySource } from './source/categories';
import type { FileSource } from './source/files';
import type { NoteSource, PayeeSource, TagSource } from './source/payees';
import type { PreferenceSource } from './source/preferences';
import type {
  CustomReportSource,
  DashboardSource,
  FilterSource,
} from './source/reports';
import type { RuleSource } from './source/rules';
import type { ScheduleSource } from './source/schedules';
import type { ServerSource } from './source/server';
import type { TransactionSource } from './source/transactions';
import type { UndoState } from './types';

/** The kinds of data a write can change. */
export type DataKind =
  | 'accounts'
  | 'budgets'
  | 'categories'
  | 'transactions'
  | 'payees'
  | 'rules'
  | 'schedules'
  | 'tags'
  | 'notes'
  | 'filters'
  | 'reports'
  | 'dashboards'
  | 'preferences'
  | 'device-preferences'
  | 'files'
  | 'server'
  | 'banks'
  | 'history';

export type ChangeListener = (changed: ReadonlySet<DataKind>) => void;

/**
 * Everything the app can ask of a budget.
 *
 * Methods have the names and arguments of `@actual-app/api` where it has them.
 * In each group, the rest comes after a line that says so. Amounts are whole
 * cents, dates `2026-12-26`, months `2026-12`. A refused read or write rejects
 * with a `BudgetSourceError`.
 */
export interface BudgetSource
  extends
    AccountSource,
    BudgetMonthSource,
    CategorySource,
    TransactionSource,
    PayeeSource,
    TagSource,
    NoteSource,
    RuleSource,
    ScheduleSource,
    CustomReportSource,
    DashboardSource,
    FilterSource,
    PreferenceSource,
    FileSource,
    ServerSource,
    BankSource {
  /**
   * Makes everything `update` writes one change and one step to undo. When
   * `update` rejects, so does the batch, and nothing it wrote stays.
   *
   * What a screen reads inside `update`, or a method works out from what is
   * there, may be from before the batch. So decide what to write first, and use
   * a single method where one write builds on another.
   *
   * The batch of `@actual-app/api` holds its writes until the end, which makes
   * those reads old. It gives no step to undo, and after a failure it still
   * sends what was written before it. A source built on it has to add both.
   */
  batchBudgetUpdates(update: () => Promise<void>): Promise<void>;

  // Not in @actual-app/api yet

  /** The day the budget is read on, which decides what is due or upcoming. */
  today(): string;
  /**
   * Whether the open budget came out of Actual. It is changed with Actual's own
   * code, and what needs a server is refused with `not-supported`.
   */
  isFromActual(): boolean;
  /**
   * The address of the server when it is made up, as the one of the sample is:
   * nothing is sent to it, and no bank or key behind it is real. `null` when
   * there is a real one.
   */
  demoServer(): string | null;
  /**
   * Whether an account of the open budget can be linked to a bank. A budget that
   * someone made here cannot while the banks are made up.
   */
  hasBanks(): boolean;
  /** Tells which kinds of data changed. Returns how to stop listening. */
  subscribe(listener: ChangeListener): () => void;
  /** Starts the sample again. Only a source with sample budgets has it. */
  resetSample?(): Promise<void>;
  /** Leaves a budget from Actual for the sample as it was. Only where there is one. */
  returnToSample?(): Promise<void>;
  /**
   * Opens a budget from Actual here that another tab has open, or the one that
   * this tab would show. The other tab saves its last change and lets go.
   * Refused with `tab-not-answering` when it does not.
   */
  takeOverBudget?(budgetId?: string): Promise<void>;
  getUndoState(): Promise<UndoState>;
  undo(): Promise<void>;
  redo(): Promise<void>;
}
