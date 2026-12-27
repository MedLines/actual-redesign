import type {
  NewDashboardWidget,
  RuleCondition,
  SummaryContent,
  TimeFrame,
} from '../../types';

import { monthOf, yearOf } from '@/lib/months';

/** Dashboards are twelve columns wide. */
const THIRD = 4;
const QUARTER = 3;

const onBudget: RuleCondition = {
  field: 'account',
  op: 'onBudget',
  value: null,
};
const notTransfer: RuleCondition = {
  field: 'transfer',
  op: 'is',
  value: false,
};
const moneyIn: RuleCondition = { field: 'amount', op: 'gt', value: 0 };
const moneyOut: RuleCondition = { field: 'amount', op: 'lt', value: 0 };

/**
 * The cards a new budget starts with, after DEFAULT_DASHBOARD_STATE in Actual's
 * packages/loot-core/src/shared/dashboard.ts.
 */
export function defaultDashboard(
  pageId: string,
  today: string,
): NewDashboardWidget[] {
  const yearToDate: TimeFrame = {
    start: `${yearOf(today)}-01`,
    end: monthOf(today),
    mode: 'yearToDate',
  };
  const summary = (
    column: number,
    name: string,
    type: Exclude<SummaryContent['type'], 'percentage'>,
    amount: RuleCondition,
  ): NewDashboardWidget => ({
    dashboard_page_id: pageId,
    type: 'summary-card',
    x: column * QUARTER,
    y: 0,
    width: QUARTER,
    height: 2,
    meta: {
      name,
      content: { type },
      timeFrame: yearToDate,
      fontSizeMode: 'matched',
      conditions: [amount, onBudget, notTransfer],
      conditionsOp: 'and',
    },
  });
  const place = { dashboard_page_id: pageId, width: THIRD, height: 2 };

  return [
    summary(0, 'Total Income (YTD)', 'sum', moneyIn),
    summary(1, 'Total Expenses (YTD)', 'sum', moneyOut),
    summary(2, 'Avg Per Month', 'avgPerMonth', moneyOut),
    summary(3, 'Avg Per Transaction', 'avgPerTransact', moneyOut),
    { ...place, type: 'net-worth-card', x: 0, y: 2, meta: null },
    { ...place, type: 'cash-flow-card', x: THIRD, y: 2, meta: null },
    { ...place, type: 'spending-card', x: 2 * THIRD, y: 2, meta: null },
    { ...place, type: 'calendar-card', x: 0, y: 4, meta: null },
    { ...place, type: 'age-of-money-card', x: THIRD, y: 4, meta: null },
  ];
}
