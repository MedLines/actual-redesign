import type { FilterConditions } from './filter';

export type ReportInterval =
  | 'Daily'
  | 'Weekly'
  | 'Monthly'
  | 'Quarterly'
  | 'Yearly';

export type ReportGroupBy =
  | 'Category'
  | 'Group'
  | 'CategoryGroup'
  | 'Payee'
  | 'Account'
  | 'Tag'
  | 'Interval';

/** Which money a report counts. The net types drop what nets out the other way. */
export type ReportBalanceType =
  | 'Payment'
  | 'Deposit'
  | 'Net'
  | 'Net Payment'
  | 'Net Deposit'
  | 'Budgeted';

export type ReportSortBy = 'asc' | 'desc' | 'name' | 'budget';

export type ReportGraphType =
  | 'TableGraph'
  | 'BarGraph'
  | 'StackedBarGraph'
  | 'LineGraph'
  | 'AreaGraph'
  | 'DonutGraph';

export type ReportDateRange =
  | 'This week'
  | 'Last week'
  | 'This month'
  | 'Last month'
  | 'Current quarter'
  | 'Previous quarter'
  | 'Last 30 days'
  | 'Last 3 months'
  | 'Last 6 months'
  /**
   * This month and the five before it. Not in Actual, which shows a range it
   * does not know as all time: a source for real budgets has to save it as dates.
   */
  | '6 months'
  | 'Last 12 months'
  | 'Year to date'
  | 'Last year'
  | 'Prior year to date'
  | 'All time';

export type ReportTagScope =
  | { mode: 'all' }
  | { mode: 'selected'; tagIds: string[] };

/** A saved custom report. */
export type CustomReport = FilterConditions & {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  /** Use `startDate` and `endDate` as they are instead of `dateRange`. */
  isDateStatic: boolean;
  dateRange: ReportDateRange;
  mode: 'total' | 'time';
  groupBy: ReportGroupBy;
  tagScope: ReportTagScope;
  interval: ReportInterval;
  balanceType: ReportBalanceType;
  sortBy: ReportSortBy;
  showEmpty: boolean;
  showOffBudget: boolean;
  showHiddenCategories: boolean;
  includeCurrentInterval: boolean;
  showUncategorized: boolean;
  trimIntervals: boolean;
  showTrendLines: boolean;
  graphType: ReportGraphType;
  /** How many rows show at first, every row unless set. Not in Actual. */
  rowLimit?: number;
};

export type NewCustomReport = Omit<CustomReport, 'id'>;
