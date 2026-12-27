import type { MonteCarloMeta } from '../types';

import { createNormalRandom, createRandom } from './random';
import {
  filterTransactions,
  isOnBudget,
  type ReportData,
  transferAccountOf,
} from './reportData';

import { addDays, addMonthsToDay } from '@/lib/dates';
import { sum } from '@/lib/money';

/** One possible future. */
export type MonteCarloRun = {
  /** Full years with money, at most the years that were asked for. */
  yearsLasted: number;
  /** At the end, zero when the savings ran out. */
  savingsLeft: number;
};

export type MonteCarloReport = {
  /** From the best future to the worst. */
  runs: MonteCarloRun[];
  /** How many of the futures lasted, from 0 to 1. */
  successRate: number;
  /** One in ten does worse, half do worse, and one in ten does better. */
  badLuck: MonteCarloRun;
  middle: MonteCarloRun;
  goodLuck: MonteCarloRun;
  years: number;
  yearsUntilStart: number;
  startingSavings: number;
  annualWithdrawal: number;
  annualContribution: number;
};

type Plan = Pick<
  MonteCarloReport,
  | 'years'
  | 'yearsUntilStart'
  | 'startingSavings'
  | 'annualWithdrawal'
  | 'annualContribution'
> & { expectedReturn: number; returnDeviation: number; inflation: number };

const SEED = 1234;
const DEFAULT_SIMULATIONS = 1000;
/** A year cannot lose more than everything. */
const WORST_RETURN = -1;

function simulate(plan: Plan, nextNormal: () => number): MonteCarloRun {
  const grow = (savings: number) =>
    savings *
    (1 +
      Math.max(
        WORST_RETURN,
        plan.expectedReturn + plan.returnDeviation * nextNormal(),
      ));

  let savings = plan.startingSavings;
  // Amounts are in the money of today, so what is put away rises with prices too.
  let contribution = plan.annualContribution;
  for (let year = 0; year < plan.yearsUntilStart; year++) {
    contribution *= 1 + plan.inflation;
    savings = grow(savings) + contribution;
  }
  let withdrawal =
    plan.annualWithdrawal * (1 + plan.inflation) ** plan.yearsUntilStart;
  for (let year = 0; year < plan.years; year++) {
    if (savings < withdrawal) return { yearsLasted: year, savingsLeft: 0 };
    savings = grow(savings - withdrawal);
    withdrawal *= 1 + plan.inflation;
  }
  return { yearsLasted: plan.years, savingsLeft: Math.round(savings) };
}

/** What came in and went out of the budget in the last twelve months. */
function lastTwelveMonths(data: ReportData): { spent: number; kept: number } {
  const start = addDays(addMonthsToDay(data.today, -12), 1);
  const amounts = filterTransactions(data, {})
    .filter(row => row.date >= start && row.date <= data.today)
    .filter(row => !row.starting_balance_flag && isOnBudget(row, data))
    .filter(row => transferAccountOf(row, data) === null)
    .map(row => row.amount);
  return {
    spent: 0 - sum(amounts.filter(amount => amount < 0)),
    kept: Math.max(0, sum(amounts)),
  };
}

/**
 * Plays out many futures with good and bad years. A short version of Actual's
 * Monte Carlo report: one pot of savings, no taxes, and withdrawals that follow
 * inflation.
 */
export function monteCarloReport(
  data: ReportData,
  meta: MonteCarloMeta,
): MonteCarloReport {
  const {
    accountIds = data.accounts
      .filter(({ closed }) => !closed)
      .map(({ id }) => id),
    years = 30,
    yearsUntilStart = 0,
    expectedReturnMean = 0.06,
    returnStdDev = 0.1,
    inflationMean = 0.025,
    simulationCount = DEFAULT_SIMULATIONS,
  } = meta;
  const { spent, kept } = lastTwelveMonths(data);
  const balances = data.transactions
    .filter(
      ({ account, date }) => accountIds.includes(account) && date <= data.today,
    )
    .map(({ amount }) => amount);
  const plan: Plan = {
    years,
    yearsUntilStart,
    startingSavings: sum(balances),
    annualWithdrawal: meta.annualWithdrawal ?? spent,
    annualContribution: meta.annualContribution ?? kept,
    expectedReturn: expectedReturnMean,
    returnDeviation: returnStdDev,
    inflation: inflationMean,
  };

  const nextNormal = createNormalRandom(createRandom(SEED));
  const runs = Array.from({ length: Math.max(1, simulationCount) }, () =>
    simulate(plan, nextNormal),
  ).sort(
    (a, b) => b.yearsLasted - a.yearsLasted || b.savingsLeft - a.savingsLeft,
  );
  const runAt = (share: number): MonteCarloRun =>
    runs[Math.floor(share * (runs.length - 1))] ?? {
      yearsLasted: 0,
      savingsLeft: 0,
    };
  return {
    runs,
    successRate:
      runs.filter(({ yearsLasted }) => yearsLasted >= years).length /
      runs.length,
    badLuck: runAt(0.9),
    middle: runAt(0.5),
    goodLuck: runAt(0.1),
    years,
    yearsUntilStart,
    startingSavings: plan.startingSavings,
    annualWithdrawal: plan.annualWithdrawal,
    annualContribution: plan.annualContribution,
  };
}
