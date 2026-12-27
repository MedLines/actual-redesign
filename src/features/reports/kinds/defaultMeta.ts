import type { ReportMetas } from './reportKinds';
import { conditionsOfSubject } from './summary/summarySubject';

import type { TimeFrame } from '@/data';
import { addMonths, monthOf, yearOf } from '@/lib/months';

/**
 * What a new card shows until someone changes it. `monthlySaving` is what this
 * budget puts away, so that the plans for later do not start from nothing.
 */
export function defaultMeta(today: string, monthlySaving: number): ReportMetas {
  const end = monthOf(today);
  const lastMonths = (count: number): TimeFrame => ({
    start: addMonths(end, 1 - count),
    end,
    mode: 'sliding-window',
  });
  return {
    'cash-flow': { timeFrame: lastMonths(12) },
    spending: { isLive: true, mode: 'single-month' },
    'age-of-money': { timeFrame: lastMonths(12) },
    'balance-forecast': {
      monthsFromToday: 3,
      conditions: [{ field: 'account', op: 'onBudget', value: null }],
      conditionsOp: 'and',
    },
    'budget-analysis': { timeFrame: lastMonths(12) },
    sankey: { timeFrame: lastMonths(1), mode: 'spent' },
    crossover: {
      estimatedReturn: 0.05,
      safeWithdrawalRate: 0.04,
      expectedContribution: monthlySaving,
    },
    // Everything in the money of today, so prices do not rise.
    'monte-carlo': {
      expectedReturnMean: 0.05,
      inflationMean: 0,
      annualContribution: 12 * monthlySaving,
      yearsUntilStart: 30,
    },
    'net-worth': { timeFrame: lastMonths(12) },
    calendar: { timeFrame: lastMonths(1) },
    summary: {
      content: { type: 'avgPerDay' },
      timeFrame: { start: `${yearOf(today)}-01`, end, mode: 'yearToDate' },
      conditions: conditionsOfSubject('spending'),
      conditionsOp: 'and',
    },
    markdown: { content: '' },
  };
}
