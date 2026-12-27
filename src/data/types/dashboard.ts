import type { FilterConditions } from './filter';
import type { ReportInterval } from './report';

export type DashboardPage = {
  id: string;
  name: string;
};

export type TimeFrameMode =
  | 'sliding-window'
  | 'static'
  | 'full'
  | 'lastMonth'
  | 'lastYear'
  | 'yearToDate'
  | 'priorYearToDate'
  | 'currentQuarter'
  | 'previousQuarter';

/** `start` and `end` are months, or days for reports that work by day. */
export type TimeFrame = {
  start: string;
  end: string;
  mode: TimeFrameMode;
};

type Named = { name?: string };
type Filtered = Named & Partial<FilterConditions>;
type Timed = Filtered & { timeFrame?: TimeFrame };

export type NetWorthInterval = Exclude<ReportInterval, 'Quarterly'>;

export type NetWorthMeta = Timed & {
  interval?: NetWorthInterval;
  mode?: 'trend' | 'stacked';
};

export type CashFlowMeta = Timed & { showBalance?: boolean };

export type CalendarMeta = Timed;

export type SpendingAverageRange =
  | { mode: 'last-n-months'; months: 3 | 6 | 12 }
  | { mode: 'year-to-date' }
  | { mode: 'all-time' };

export type SpendingMeta = Filtered & {
  /** `2026-12` */
  compare?: string;
  /** The month to compare with when `mode` is `single-month`. */
  compareTo?: string;
  /** Follow the current month instead of `compare`. */
  isLive?: boolean;
  mode?: 'single-month' | 'budget' | 'average';
  averageRange?: SpendingAverageRange;
};

export type BudgetAnalysisMeta = Timed & {
  graphType?: 'Line' | 'Bar';
  showBalance?: boolean;
  showHiddenCategories?: boolean;
};

export type CrossoverProjection = 'hampel' | 'median' | 'mean';

export type CrossoverMeta = Named & {
  /** Every category that is not income unless set. */
  expenseCategoryIds?: string[];
  showHiddenCategories?: boolean;
  /** The accounts with the savings, every account unless set. */
  incomeAccountIds?: string[];
  timeFrame?: TimeFrame;
  /** Per year, 0.04 unless set. */
  safeWithdrawalRate?: number;
  /** Per year. `null` works it out from the past. */
  estimatedReturn?: number | null;
  /** Whole cents a month, nothing unless set. */
  expectedContribution?: number | null;
  projectionType?: CrossoverProjection;
  /** 1 plans to spend as much as today. */
  expenseAdjustmentFactor?: number;
};

export type SummaryContent =
  | { type: 'sum' | 'avgPerMonth' | 'avgPerYear' | 'avgPerTransact' }
  /** From the first day with any transaction in the period. Not in Actual. */
  | { type: 'avgPerDay' }
  | {
      type: 'percentage';
      divisorConditions: FilterConditions['conditions'];
      divisorConditionsOp: FilterConditions['conditionsOp'];
      divisorAllTimeDateRange?: boolean;
    };

export type SummaryMeta = Timed & {
  content?: SummaryContent;
  fontSizeMode?: 'dynamic' | 'matched' | 'static';
  staticFontSize?: number;
};

export type SankeyMeta = Timed & {
  mode?: 'budgeted' | 'spent';
  /** Categories under this share of the total are shown together as Other. */
  categoryPercentage?: number;
  categorySort?: 'per-group' | 'global' | 'budget-order';
  showPercentages?: boolean;
  /** Show the accounts as one. Only for what was spent, as is the next one. */
  groupAccounts?: boolean;
  showTransfers?: boolean;
};

export type AgeOfMoneyGranularity = 'daily' | 'weekly' | 'monthly';

export type AgeOfMoneyMeta = Timed & { granularity?: AgeOfMoneyGranularity };

export type BalanceForecastMeta = Filtered & {
  /**
   * The schedules unless set. `tracking-budget` goes by what each month plans to
   * keep: a point a month, for all money on the budget. An envelope budget has no
   * such plan and uses the schedules.
   */
  source?: 'schedules' | 'tracking-budget';
  /** Every account unless set. */
  accounts?: string[];
  monthsFromToday?: number;
  granularity?: 'Daily' | 'Monthly';
  /** Also subtract what is usually spent beside the schedules. */
  includeUsualSpending?: boolean;
};

/** How long savings last once work stops. */
export type MonteCarloMeta = Named & {
  /** Every open account unless set. */
  accountIds?: string[];
  /** Whole cents. `null` uses what was spent in the last twelve months. */
  annualWithdrawal?: number | null;
  /** Whole cents. `null` uses what was kept in the last twelve months. */
  annualContribution?: number | null;
  /** How long the contributions go on before the withdrawals start. */
  yearsUntilStart?: number;
  /** How long the savings have to last. */
  years?: number;
  /** Per year, as are the next two. */
  expectedReturnMean?: number;
  returnStdDev?: number;
  inflationMean?: number;
  simulationCount?: number;
};

type Widget<Type extends string, Meta> = {
  id: string;
  dashboard_page_id: string;
  type: Type;
  x: number;
  y: number;
  width: number;
  height: number;
  meta: Meta;
};

export type DashboardWidget =
  | Widget<'net-worth-card', NetWorthMeta | null>
  | Widget<'cash-flow-card', CashFlowMeta | null>
  | Widget<'spending-card', SpendingMeta | null>
  | Widget<'budget-analysis-card', BudgetAnalysisMeta | null>
  | Widget<'crossover-card', CrossoverMeta | null>
  | Widget<'summary-card', SummaryMeta | null>
  | Widget<'calendar-card', CalendarMeta | null>
  | Widget<'sankey-card', SankeyMeta | null>
  | Widget<'age-of-money-card', AgeOfMoneyMeta | null>
  | Widget<'balance-forecast-card', BalanceForecastMeta | null>
  | Widget<'monte-carlo-card', MonteCarloMeta | null>
  | Widget<
      'markdown-card',
      { content: string; text_align?: 'left' | 'right' | 'center' }
    >
  /** Shows the saved report with this id. */
  | Widget<'custom-report', { id: string }>;

type WithoutId<T> = T extends unknown ? Omit<T, 'id'> : never;
type Changes<T> = T extends unknown ? Partial<Omit<T, 'id' | 'type'>> : never;

export type NewDashboardWidget = WithoutId<DashboardWidget>;
export type DashboardWidgetUpdate = { id: string } & Changes<DashboardWidget>;
