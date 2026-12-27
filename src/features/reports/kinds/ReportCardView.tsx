import { AgeOfMoneyView } from './age-of-money/AgeOfMoneyView';
import { BalanceForecastView } from './balance-forecast/BalanceForecastView';
import { BudgetAnalysisView } from './budget-analysis/BudgetAnalysisView';
import { CalendarView } from './calendar/CalendarView';
import { CashFlowView } from './cash-flow/CashFlowView';
import { CrossoverView } from './crossover/CrossoverView';
import { MoneyFlowView } from './money-flow/MoneyFlowView';
import { MonteCarloView } from './monte-carlo/MonteCarloView';
import { NetWorthView } from './net-worth/NetWorthView';
import { NoteView } from './note/NoteView';
import type { ReportWidget } from './reportKinds';
import { SpendingView } from './spending/SpendingView';
import { SummaryView } from './summary/SummaryView';

type ReportCardViewProps = { widget: ReportWidget; isNarrow: boolean };

/** What the card of a report shows, whatever its kind. */
export function ReportCardView({ widget, isNarrow }: ReportCardViewProps) {
  const shared = { size: 'card', isNarrow } as const;
  switch (widget.type) {
    case 'cash-flow-card':
      return <CashFlowView meta={widget.meta ?? {}} {...shared} />;
    case 'spending-card':
      return <SpendingView meta={widget.meta ?? {}} {...shared} />;
    case 'age-of-money-card':
      return <AgeOfMoneyView meta={widget.meta ?? {}} {...shared} />;
    case 'balance-forecast-card':
      return <BalanceForecastView meta={widget.meta ?? {}} {...shared} />;
    case 'budget-analysis-card':
      return <BudgetAnalysisView meta={widget.meta ?? {}} {...shared} />;
    case 'sankey-card':
      return <MoneyFlowView meta={widget.meta ?? {}} {...shared} />;
    case 'crossover-card':
      return <CrossoverView meta={widget.meta ?? {}} {...shared} />;
    case 'monte-carlo-card':
      return <MonteCarloView meta={widget.meta ?? {}} {...shared} />;
    case 'net-worth-card':
      return <NetWorthView meta={widget.meta ?? {}} {...shared} />;
    case 'calendar-card':
      return <CalendarView meta={widget.meta ?? {}} {...shared} />;
    case 'summary-card':
      return <SummaryView meta={widget.meta ?? {}} {...shared} />;
    case 'markdown-card':
      return <NoteView meta={widget.meta} />;
  }
}
