import type { NewCustomReport } from '../types';

/** What a new report shows. The same choices as in Actual, except for the range. */
export const defaultCustomReport: NewCustomReport = {
  name: '',
  startDate: '',
  endDate: '',
  isDateStatic: false,
  dateRange: '6 months',
  mode: 'total',
  groupBy: 'Category',
  tagScope: { mode: 'all' },
  interval: 'Monthly',
  balanceType: 'Payment',
  sortBy: 'desc',
  showEmpty: false,
  showOffBudget: false,
  showHiddenCategories: true,
  includeCurrentInterval: true,
  showUncategorized: true,
  trimIntervals: false,
  showTrendLines: false,
  graphType: 'BarGraph',
  conditions: [],
  conditionsOp: 'and',
};
