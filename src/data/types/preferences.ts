import type { BudgetType } from './budget-month';

import type { NumberFormat } from '@/lib/money';

export type { NumberFormat };

export type DateFormat =
  | 'MM/dd/yyyy'
  | 'dd/MM/yyyy'
  | 'yyyy-MM-dd'
  | 'MM.dd.yyyy'
  | 'dd.MM.yyyy'
  | 'dd-MM-yyyy';

/** 0 is Sunday. */
export type FirstDayOfWeek = '0' | '1' | '2' | '3' | '4' | '5' | '6';

type Flag = 'true' | 'false';

/** Minutes between automatic bank syncs, `0` for never. */
type Minutes = `${number}`;

/**
 * How far ahead schedules show: a number of days, a preset, or
 * `<number>-day|week|month|year`.
 */
export type UpcomingLength =
  | `${number}`
  | 'oneMonth'
  | 'currentMonth'
  | `${number}-${'day' | 'week' | 'month' | 'year'}`;

/** Preferences that belong to the budget and follow it to every device. */
export type SyncedPreferences = Partial<{
  budgetType: BudgetType;
  upcomingScheduledTransactionLength: UpcomingLength;
  firstDayOfWeekIdx: FirstDayOfWeek;
  dateFormat: DateFormat;
  numberFormat: NumberFormat;
  hideFraction: Flag;
  isPrivacyEnabled: Flag;
  defaultCurrencyCode: string;
  currencySymbolPosition: 'before' | 'after';
  currencySpaceBetweenAmountAndSymbol: Flag;
  'bank-sync-interval': Minutes;
  'learn-categories': Flag;
  'show-hidden-tags': Flag;
  /** Whether a new date for one half of a transfer moves the other half. */
  'sync-transfer-date': Flag;
  'sidebar-menu-items': string;
  'sidebar-start-page': string;
  'transaction-table-columns': string;
  [accountColumns: `transaction-table-columns-${string}`]: string;
  [runningBalance: `show-balances-${string}`]: Flag;
  [hideCleared: `hide-cleared-${string}`]: Flag;
  [hideReconciled: `hide-reconciled-${string}`]: Flag;
  [netWorthChart: `show-account-${string}-net-worth-chart`]: Flag;
  [importSettings: `import-settings-${string}`]: string;
  [importPending: `sync-import-pending-${string}`]: Flag;
  [reimportDeleted: `sync-reimport-deleted-${string}`]: Flag;
  [importNotes: `sync-import-notes-${string}`]: Flag;
  [importTransactions: `sync-import-transactions-${string}`]: Flag;
  [updateDates: `sync-update-dates-${string}`]: Flag;
  /** A `BankFieldMapping` as JSON, see `readBankFieldMapping`. */
  [bankFields: `custom-sync-mappings-${string}`]: string;
}>;

export type SyncedPreferenceId = keyof SyncedPreferences & string;

/** Preferences of this device, whichever budget is open. */
export type DevicePreferences = {
  theme: string;
  language: string | null;
  'ui.showClosedAccounts': boolean;
  'sidebar.accountsOpenState': Record<string, boolean>;
  sidebarWidth: number | null;
  sidebarCollapsed: boolean;
  'expand-splits': boolean;
  'budget.collapsed': string[];
  'budget.summaryCollapsed': boolean;
  'budget.showHiddenCategories': boolean;
  maxMonths: number;
  /** Payees that look like another one and are not the same. Not in Actual. */
  'payees.keptApart': string[];
  /** The cards of the reports overview that are switched off. Not in Actual. */
  'reports.hiddenCards': string[];
  /** What a custom report shows beside its chart. */
  reportsViewLegend: boolean;
  reportsViewSummary: boolean;
  reportsViewLabel: boolean;
  /** Not in Actual. */
  singleKeyShortcuts: boolean;
  'schedules.showCompleted': boolean;
  'schedules.sort': string | null;
  /** The words about a budget from Actual that cannot be changed here. */
  'ui.fromActualBannerClosed': boolean;
  'tour.introSeen': boolean;
  /** The note about who designed this app. Not in Actual. */
  'ui.designerNoteSeen': boolean;
  /** When someone first used the app in this browser, in milliseconds. `0` before that. */
  'ui.firstUsedAt': number;
  notifyWhenUpdateIsAvailable: boolean;
  'flags.updateNotificationShownForVersion': string | null;
};
