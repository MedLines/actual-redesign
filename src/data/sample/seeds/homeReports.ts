import { defaultCustomReport } from '../../reports/defaultCustomReport';
import type {
  CustomReport,
  NewCustomReport,
  NewDashboardWidget,
  TimeFrame,
} from '../../types';
import { createId } from '../collections';
import type { BudgetDocument } from '../document';

const PAGE = 'my-cards';
const THIRD = 4;

const lastTwelveMonths: TimeFrame = {
  start: '2026-01',
  end: '2026-12',
  mode: 'sliding-window',
};
const thisMonth: TimeFrame = {
  start: '2026-12',
  end: '2026-12',
  mode: 'sliding-window',
};
const thisYear: TimeFrame = {
  start: '2026-01',
  end: '2026-12',
  mode: 'yearToDate',
};

const thisYearReport: NewCustomReport = {
  ...defaultCustomReport,
  startDate: '2026-01-01',
  endDate: '2026-12-26',
  dateRange: 'Year to date',
};

const reports: CustomReport[] = [
  {
    ...thisYearReport,
    id: 'payees-this-year',
    name: 'Payees this year',
    mode: 'total',
    groupBy: 'Payee',
    graphType: 'DonutGraph',
    conditions: [{ field: 'transfer', op: 'is', value: false }],
  },
  {
    ...thisYearReport,
    id: 'food-month-by-month',
    name: 'Food, month by month',
    mode: 'time',
    groupBy: 'Category',
    graphType: 'BarGraph',
    conditions: [{ field: 'category_group', op: 'is', value: 'group-food' }],
  },
];

/** Puts a card on a row of three, over one or more columns. */
function at(row: number, column: number, span = 1) {
  return {
    dashboard_page_id: PAGE,
    x: column * THIRD,
    y: row * 2,
    width: span * THIRD,
    height: 2,
  };
}

const widgets: NewDashboardWidget[] = [
  {
    ...at(0, 0, 2),
    type: 'cash-flow-card',
    meta: { timeFrame: lastTwelveMonths },
  },
  {
    ...at(0, 2),
    type: 'spending-card',
    meta: { isLive: true, mode: 'single-month' },
  },
  {
    ...at(1, 0, 3),
    type: 'sankey-card',
    meta: { timeFrame: thisMonth, mode: 'spent', categoryPercentage: 5 },
  },
  {
    ...at(2, 0, 2),
    type: 'balance-forecast-card',
    meta: {
      monthsFromToday: 3,
      conditions: [{ field: 'account', op: 'onBudget', value: null }],
      conditionsOp: 'and',
    },
  },
  {
    ...at(2, 2),
    type: 'age-of-money-card',
    meta: { timeFrame: lastTwelveMonths },
  },
  {
    ...at(3, 0),
    type: 'budget-analysis-card',
    meta: { timeFrame: lastTwelveMonths },
  },
  {
    ...at(3, 1),
    type: 'crossover-card',
    meta: {
      estimatedReturn: 0.05,
      safeWithdrawalRate: 0.04,
      expectedContribution: 700_00,
    },
  },
  {
    ...at(3, 2),
    type: 'monte-carlo-card',
    meta: {
      expectedReturnMean: 0.06,
      inflationMean: 0.025,
      annualContribution: 9600_00,
      yearsUntilStart: 30,
    },
  },
  { ...at(4, 0), type: 'custom-report', meta: { id: 'payees-this-year' } },
  {
    ...at(4, 1),
    type: 'net-worth-card',
    meta: { timeFrame: lastTwelveMonths },
  },
  {
    ...at(4, 2),
    height: 1,
    type: 'summary-card',
    meta: {
      name: 'One number',
      content: { type: 'avgPerDay' },
      timeFrame: thisYear,
      conditions: [
        { field: 'amount', op: 'lt', value: 0 },
        { field: 'account', op: 'onBudget', value: null },
        { field: 'transfer', op: 'is', value: false },
      ],
      conditionsOp: 'and',
    },
  },
  {
    ...at(4, 2),
    y: 9,
    height: 1,
    type: 'markdown-card',
    meta: {
      content:
        'Boiler service is due in March. Put $30 a month in Home until then.',
    },
  },
  {
    ...at(5, 0, 2),
    type: 'custom-report',
    meta: { id: 'food-month-by-month' },
  },
  { ...at(5, 2), type: 'calendar-card', meta: { timeFrame: thisMonth } },
];

export function withHomeReports(document: BudgetDocument): BudgetDocument {
  return {
    ...document,
    reports,
    dashboardWidgets: widgets.map(widget => ({ ...widget, id: createId() })),
  };
}
