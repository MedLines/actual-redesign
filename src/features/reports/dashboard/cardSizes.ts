import type { DashboardWidget } from '@/data';

type Size = Pick<DashboardWidget, 'width' | 'height'>;

const third: Size = { width: 4, height: 2 };

/** How large a card is when it is added. */
export const cardSizes: Record<DashboardWidget['type'], Size> = {
  'cash-flow-card': { width: 8, height: 2 },
  'spending-card': third,
  'age-of-money-card': third,
  'balance-forecast-card': { width: 8, height: 2 },
  'budget-analysis-card': third,
  'sankey-card': { width: 12, height: 2 },
  'crossover-card': third,
  'monte-carlo-card': third,
  'net-worth-card': third,
  'calendar-card': third,
  'summary-card': { width: 4, height: 1 },
  'markdown-card': { width: 4, height: 1 },
  'custom-report': third,
};
