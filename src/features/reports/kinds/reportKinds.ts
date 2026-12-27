import type { NoteMeta } from './note/NoteView';

import type {
  AgeOfMoneyMeta,
  BalanceForecastMeta,
  BudgetAnalysisMeta,
  CalendarMeta,
  CashFlowMeta,
  CrossoverMeta,
  DashboardWidget,
  MonteCarloMeta,
  NetWorthMeta,
  SankeyMeta,
  SpendingMeta,
  SummaryMeta,
} from '@/data';
import type { ReportKind } from '@/navigation';

/** What each kind of report can be set to. */
export type ReportMetas = {
  'cash-flow': CashFlowMeta;
  spending: SpendingMeta;
  'age-of-money': AgeOfMoneyMeta;
  'balance-forecast': BalanceForecastMeta;
  'budget-analysis': BudgetAnalysisMeta;
  sankey: SankeyMeta;
  crossover: CrossoverMeta;
  'monte-carlo': MonteCarloMeta;
  'net-worth': NetWorthMeta;
  calendar: CalendarMeta;
  summary: SummaryMeta;
  markdown: NoteMeta;
};

export type ReportWidget = Exclude<DashboardWidget, { type: 'custom-report' }>;

/** In the order of the menu that adds a card. */
export const reportKinds: readonly ReportKind[] = [
  'cash-flow',
  'spending',
  'age-of-money',
  'balance-forecast',
  'budget-analysis',
  'sankey',
  'crossover',
  'monte-carlo',
  'net-worth',
  'calendar',
  'summary',
  'markdown',
];

export function toReportKind(text: string | undefined): ReportKind | undefined {
  return reportKinds.find(kind => kind === text);
}

export function kindOf({ type }: ReportWidget): ReportKind {
  return type.slice(0, -'-card'.length) as ReportKind;
}
