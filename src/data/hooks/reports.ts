import { type AgeOfMoneyReport, ageOfMoneyReport } from '../reports/ageOfMoney';
import {
  type BalanceForecastReport,
  balanceForecastReport,
} from '../reports/balanceForecast';
import {
  budgetAnalysisMonths,
  type BudgetAnalysisReport,
  budgetAnalysisReport,
} from '../reports/budgetAnalysis';
import { type CalendarReport, calendarReport } from '../reports/calendar';
import {
  type CashFlowInterval,
  type CashFlowReport,
  cashFlowReport,
} from '../reports/cashFlow';
import { type CrossoverReport, crossoverReport } from '../reports/crossover';
import {
  customReport,
  customReportMonths,
  type CustomReportResult,
} from '../reports/customReport';
import {
  budgetedFlowReport,
  moneyFlowMonths,
  type MoneyFlowReport,
  spentFlowReport,
} from '../reports/moneyFlow';
import { type MonteCarloReport, monteCarloReport } from '../reports/monteCarlo';
import { type NetWorthReport, netWorthReport } from '../reports/netWorth';
import {
  spendingMonth,
  type SpendingReport,
  spendingReport,
} from '../reports/spending';
import { type SummaryReport, summaryReport } from '../reports/summary';
import { type Period, resolveTimeFrame } from '../reports/timeFrame';
import {
  trackingForecastMonths,
  trackingForecastReport,
} from '../reports/trackingForecast';
import type {
  AgeOfMoneyMeta,
  BalanceForecastMeta,
  BudgetAnalysisMeta,
  CalendarMeta,
  CashFlowMeta,
  CrossoverMeta,
  MonteCarloMeta,
  NetWorthMeta,
  NewCustomReport,
  SankeyMeta,
  SpendingMeta,
  SummaryMeta,
  TimeFrame,
} from '../types';

import { preferencesRead } from './reads';
import { readBudgets, useReport } from './reportData';
import { schedulesWithStatusRead } from './schedules';

import { monthOf } from '@/lib/months';

export type ReportPeriod = Period & {
  /** The months with the first and the last transaction, `null` without any. */
  earliestMonth: string | null;
  latestMonth: string | null;
};

/** The months or days that a time frame means today. */
export function useReportPeriod(timeFrame?: TimeFrame) {
  return useReport<ReportPeriod>(
    'period',
    'transactions',
    timeFrame,
    ({ today, transactions }) => {
      const earliest = transactions[0]?.date;
      const latest = transactions.at(-1)?.date;
      return {
        ...resolveTimeFrame(timeFrame, { today, latestTransaction: latest }),
        earliestMonth: earliest ? monthOf(earliest) : null,
        latestMonth: latest ? monthOf(latest) : null,
      };
    },
  );
}

/** What everything is worth over time: accounts, assets and debts. */
export function useNetWorth(meta: NetWorthMeta = {}) {
  return useReport<NetWorthReport>('net-worth', 'transactions', meta, data =>
    netWorthReport(data, meta),
  );
}

/**
 * What came in and went out of the budget. By day for up to three months and by
 * month from there, unless `interval` is set.
 */
export function useCashFlow(
  meta: CashFlowMeta = {},
  interval?: CashFlowInterval,
) {
  return useReport<CashFlowReport>(
    'cash-flow',
    'transactions',
    [meta, interval],
    data => cashFlowReport(data, meta, interval),
  );
}

/** A month's spending day by day, beside another month, the budget or an average. */
export function useSpending(meta: SpendingMeta = {}) {
  return useReport<SpendingReport>(
    'spending',
    'budgets',
    meta,
    async (data, reads) =>
      spendingReport(
        data,
        meta,
        await readBudgets(
          {
            start: spendingMonth(meta, data.today),
            end: spendingMonth(meta, data.today),
          },
          reads,
        ),
      ),
  );
}

/** Budgeted, spent and left, month by month. */
export function useBudgetAnalysis(meta: BudgetAnalysisMeta = {}) {
  return useReport<BudgetAnalysisReport>(
    'budget-analysis',
    'budgets',
    meta,
    async (data, reads) =>
      budgetAnalysisReport(
        data,
        meta,
        await readBudgets(budgetAnalysisMonths(data, meta), reads),
      ),
  );
}

/** What came in and went out on each day, in whole weeks. */
export function useCalendar(meta: CalendarMeta = {}) {
  return useReport<CalendarReport>('calendar', 'transactions', meta, data =>
    calendarReport(data, meta),
  );
}

/** One number: a sum, an average or a percentage. */
export function useSummary(meta: SummaryMeta = {}) {
  return useReport<SummaryReport>('summary', 'transactions', meta, data =>
    summaryReport(data, meta),
  );
}

/** How many days money waits before it is spent. */
export function useAgeOfMoney(meta: AgeOfMoneyMeta = {}) {
  return useReport<AgeOfMoneyReport>(
    'age-of-money',
    'transactions',
    meta,
    data => ageOfMoneyReport(data, meta),
  );
}

/** When the savings could pay for the expenses. */
export function useCrossover(meta: CrossoverMeta = {}) {
  return useReport<CrossoverReport>('crossover', 'transactions', meta, data =>
    crossoverReport(data, meta),
  );
}

/** The balance from today on, with what the schedules pay or the budget plans. */
export function useBalanceForecast(meta: BalanceForecastMeta = {}) {
  return useReport<BalanceForecastReport>(
    'balance-forecast',
    'schedules-and-budgets',
    meta,
    async (data, reads) => {
      const { budgetType } = await reads.get(preferencesRead);
      if (meta.source === 'tracking-budget' && budgetType === 'tracking') {
        const months = trackingForecastMonths(data, meta);
        return trackingForecastReport(
          data,
          meta,
          await readBudgets(months, reads),
        );
      }
      const schedules = await reads.get(schedulesWithStatusRead);
      return balanceForecastReport(data, meta, schedules);
    },
  );
}

/** How long the savings last in many possible futures. */
export function useMonteCarlo(meta: MonteCarloMeta = {}) {
  return useReport<MonteCarloReport>(
    'monte-carlo',
    'transactions',
    meta,
    data => monteCarloReport(data, meta),
  );
}

/** Where the money came from and where it went, or was planned to go. */
export function useMoneyFlow(meta: SankeyMeta = {}) {
  return useReport<MoneyFlowReport>(
    'money-flow',
    'budgets',
    meta,
    async (data, reads) =>
      meta.mode === 'budgeted'
        ? budgetedFlowReport(
            data,
            meta,
            await readBudgets(moneyFlowMonths(data, meta), reads),
          )
        : spentFlowReport(data, meta),
  );
}

/** The rows, intervals and totals of a custom report, saved or not. */
export function useCustomReport(report: NewCustomReport) {
  return useReport<CustomReportResult>(
    'custom',
    'budgets',
    report,
    async (data, reads) => {
      const months = customReportMonths(data, report);
      return customReport(
        data,
        report,
        months ? await readBudgets(months, reads) : [],
      );
    },
  );
}
