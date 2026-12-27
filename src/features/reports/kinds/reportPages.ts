import type { ComponentType } from 'react';

import type { ReportPageProps } from '../shared/reportProps';

import { AgeOfMoneyPage } from './age-of-money/AgeOfMoneyPage';
import { BalanceForecastPage } from './balance-forecast/BalanceForecastPage';
import { BudgetAnalysisPage } from './budget-analysis/BudgetAnalysisPage';
import { CalendarPage } from './calendar/CalendarPage';
import { CashFlowPage } from './cash-flow/CashFlowPage';
import { CrossoverPage } from './crossover/CrossoverPage';
import { MoneyFlowPage } from './money-flow/MoneyFlowPage';
import { MonteCarloPage } from './monte-carlo/MonteCarloPage';
import { NetWorthPage } from './net-worth/NetWorthPage';
import { NotePage } from './note/NotePage';
import type { ReportMetas } from './reportKinds';
import { SpendingPage } from './spending/SpendingPage';
import { SummaryPage } from './summary/SummaryPage';

export const reportPages: {
  [Kind in keyof ReportMetas]: ComponentType<
    ReportPageProps<ReportMetas[Kind]>
  >;
} = {
  'cash-flow': CashFlowPage,
  spending: SpendingPage,
  'age-of-money': AgeOfMoneyPage,
  'balance-forecast': BalanceForecastPage,
  'budget-analysis': BudgetAnalysisPage,
  sankey: MoneyFlowPage,
  crossover: CrossoverPage,
  'monte-carlo': MonteCarloPage,
  'net-worth': NetWorthPage,
  calendar: CalendarPage,
  summary: SummaryPage,
  markdown: NotePage,
};
