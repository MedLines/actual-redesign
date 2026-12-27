import { describe, expect, it } from 'vitest';

import type { ScheduleWithStatus } from '../schedules/upcoming';
import type { TimeFrame } from '../types';

import { ageOfMoneyReport, agesOfPayments } from './ageOfMoney';
import { balanceForecastReport } from './balanceForecast';
import { calendarReport } from './calendar';
import { cashFlowReport } from './cashFlow';
import { crossoverReport } from './crossover';
import { monteCarloReport } from './monteCarlo';
import { netWorthReport } from './netWorth';
import { spendingReport } from './spending';
import { medianWithoutOutliers } from './statistics';
import { summaryReport } from './summary';
import { reportData, transfer } from './testData';

const months = (start: string, end: string): TimeFrame => ({
  start,
  end,
  mode: 'static',
});

describe('netWorthReport', () => {
  it('starts a month early to show the first change', () => {
    const data = reportData([
      { date: '2026-09-10', amount: 1000 },
      { date: '2026-11-10', amount: 500 },
      { date: '2026-12-10', amount: -2000 },
    ]);
    const report = netWorthReport(data, {
      timeFrame: months('2026-11', '2026-12'),
    });
    expect(
      report.points.map(({ interval, netWorth, change }) => [
        interval,
        netWorth,
        change,
      ]),
    ).toEqual([
      ['2026-10', 1000, 0],
      ['2026-11', 1500, 500],
      ['2026-12', -500, -2000],
    ]);
    expect(report).toMatchObject({
      netWorth: -500,
      totalChange: -1500,
      lowest: -500,
      highest: 1500,
      accounts: [{ id: 'checking', name: 'Checking' }],
    });
    expect(report.points.at(-1)).toMatchObject({ assets: 0, debts: -500 });
  });

  it('does not lose money that is on its way between accounts', () => {
    const data = reportData([
      { date: '2026-10-01', amount: 1000 },
      ...transfer('savings', 400, '2026-10-31', '2026-11-02'),
    ]);
    const { points } = netWorthReport(data, {
      timeFrame: months('2026-10', '2026-11'),
    });
    expect(points.map(({ netWorth }) => netWorth)).toEqual([1000, 1000]);
  });
});

describe('cashFlowReport', () => {
  const data = reportData([
    { date: '2026-10-30', amount: 5000 },
    { date: '2026-12-01', amount: 3000 },
    { date: '2026-12-02', amount: -1200 },
    ...transfer('mortgage', 700, '2026-12-03'),
  ]);

  it('keeps transfers apart from income and expenses', () => {
    expect(
      cashFlowReport(
        data,
        { timeFrame: months('2026-12', '2026-12') },
        'Monthly',
      ),
    ).toMatchObject({
      income: 3000,
      expenses: -1200,
      transfers: -700,
      net: 1800,
      balance: 6100,
      points: [{ interval: '2026-12', balance: 6100 }],
    });
  });

  it('goes by day for a short period, and stops today', () => {
    const report = cashFlowReport(data, {
      timeFrame: months('2026-12', '2026-12'),
    });
    expect(report.interval).toBe('Daily');
    expect(report.points).toHaveLength(26);
    expect(report.balanceChange).toBe(-1900);
  });
});

describe('spendingReport', () => {
  const data = reportData([
    { date: '2026-10-05', amount: -300 },
    { date: '2026-11-05', amount: -500 },
    { date: '2026-11-30', amount: -900 },
    { date: '2026-12-04', amount: -450 },
    { date: '2026-12-10', amount: 9000 },
  ]);

  it('compares with the same day of the month before', () => {
    const { days, upToNow, difference } = spendingReport(
      data,
      { isLive: true },
      [],
    );
    expect(upToNow).toEqual({ day: 26, spent: -450, comparedWith: -500 });
    expect(difference).toBe(50);
    expect(days[27]).toEqual({ day: 28, spent: null, comparedWith: -1400 });
  });

  it('averages the months before', () => {
    const averageRange = { mode: 'last-n-months', months: 3 } as const;
    const report = spendingReport(data, { mode: 'average', averageRange }, []);
    expect(report.comparedMonths).toEqual(['2026-09', '2026-10', '2026-11']);
    expect(report.upToNow.comparedWith).toBe(-267);
  });
});

describe('calendarReport', () => {
  it('fills up the weeks and counts transfers', () => {
    const data = reportData([
      { date: '2026-11-30', amount: -100 },
      { date: '2026-12-01', amount: -300 },
      ...transfer('savings', 100, '2026-12-02'),
    ]);
    const { months: shown } = calendarReport(data, {
      timeFrame: months('2026-12', '2026-12'),
    });
    const [december] = shown;
    expect(december).toMatchObject({ income: 100, expenses: -400 });
    expect(december?.days).toHaveLength(35);
    expect(december?.days[1]).toMatchObject({
      day: '2026-11-30',
      isInMonth: false,
      expenses: 0,
    });
    expect(december?.days[2]).toMatchObject({ expensesShare: 0.75 });
  });
});

describe('summaryReport', () => {
  const data = reportData([
    { date: '2026-11-10', amount: -1000 },
    { date: '2026-12-10', amount: -1600 },
    { date: '2026-12-11', amount: 5000 },
  ]);
  const timeFrame = months('2026-11', '2026-12');
  const conditions = [{ field: 'category', op: 'is', value: 'food' } as const];

  it('counts this month up to today in an average', () => {
    const content = { type: 'avgPerMonth' } as const;
    const report = summaryReport(data, { timeFrame, content, conditions });
    expect(report.divisor).toBeCloseTo(1 + 26 / 31);
    expect(report.value).toBe(Math.round(-2600 / (1 + 26 / 31)));
  });

  it('counts the days from the first transaction, whatever the filters are', () => {
    const content = { type: 'avgPerDay' } as const;
    const salary = [{ field: 'category', op: 'is', value: 'salary' } as const];
    const income = { timeFrame, content, conditions: salary };
    expect(summaryReport(data, income).divisor).toBe(47);
    const report = summaryReport(data, { timeFrame, content, conditions });
    // From 10 November to 26 December.
    expect(report).toMatchObject({
      divisor: 47,
      value: Math.round(-2600 / 47),
    });
  });

  it('divides by what other conditions find', () => {
    const report = summaryReport(data, {
      timeFrame,
      conditions,
      content: {
        type: 'percentage',
        divisorConditions: [{ field: 'category', op: 'is', value: 'salary' }],
        divisorConditionsOp: 'and',
      },
    });
    expect(report).toMatchObject({
      value: -52,
      dividend: -2600,
      divisor: 5000,
    });
  });

  it('has no value without anything to divide by', () => {
    const content = { type: 'avgPerTransact' } as const;
    const { value } = summaryReport(reportData([]), { content });
    expect(value).toBeNull();
  });
});

describe('ageOfMoneyReport', () => {
  it('spends the oldest money first', () => {
    const income = [
      { date: '2026-10-01', amount: 1000 },
      { date: '2026-11-01', amount: 1000 },
    ];
    const expenses = [
      { date: '2026-11-11', amount: -900 },
      { date: '2026-11-21', amount: -200 },
      { date: '2026-12-01', amount: -2000 },
    ];
    expect(agesOfPayments(income, expenses)).toEqual({
      ages: [
        { date: '2026-11-11', days: 41 },
        { date: '2026-11-21', days: 20 },
        { date: '2026-12-01', days: 30 },
      ],
      hasTooLittleIncome: true,
    });
  });

  it('counts a transfer only when it leaves the budget', () => {
    const data = reportData([
      { date: '2026-12-01', amount: 1000 },
      ...transfer('savings', 300, '2026-12-11'),
      ...transfer('mortgage', 300, '2026-12-21'),
    ]);
    const timeFrame = months('2026-12', '2026-12');
    expect(ageOfMoneyReport(data, { timeFrame }).age).toBe(20);
    const onlyChecking = ageOfMoneyReport(data, {
      timeFrame,
      conditions: [{ field: 'account', op: 'is', value: 'checking' }],
    });
    expect(onlyChecking.age).toBe(15);
  });
});

describe('crossoverReport', () => {
  it('leaves out months that are far from the others', () => {
    expect(medianWithoutOutliers([100, 101, 102, 103, 900])).toBe(101.5);
    expect(medianWithoutOutliers([])).toBe(0);
  });

  it('finds the month the savings pay for the expenses', () => {
    const data = reportData([
      { date: '2026-10-01', amount: 1_000_000 },
      { date: '2026-10-02', amount: -4000 },
      { date: '2026-11-02', amount: -4000 },
    ]);
    const report = crossoverReport(data, {
      estimatedReturn: 0,
      expectedContribution: 100_000,
    });
    // 4,000 a month at 4% a year asks for 1,200,000.
    expect(report).toMatchObject({
      currentSavings: 992_000,
      targetIncome: 4000,
      targetSavings: 1_200_000,
      crossoverMonth: '2027-02',
    });
    expect(report.yearsToCrossover).toBeCloseTo(2 / 12);
  });
});

describe('balanceForecastReport', () => {
  const rent: ScheduleWithStatus = {
    id: 'rent',
    name: 'Rent',
    rule: 'rule',
    next_date: '2027-01-01',
    completed: false,
    posts_transaction: false,
    payee: 'shop',
    account: 'checking',
    amount: -800,
    amountOp: 'is',
    date: { frequency: 'monthly', start: '2026-01-01' },
    dateOp: 'is',
    category: null,
    notes: null,
    custom_upcoming_length: null,
    status: 'scheduled',
  };
  const data = reportData([{ date: '2026-12-01', amount: 1000 }]);

  it('carries the balance through the schedules', () => {
    const report = balanceForecastReport(data, { monthsFromToday: 2 }, [rent]);
    expect(report.points[0]).toMatchObject({
      date: '2026-12-26',
      balance: 1000,
    });
    expect(report.lowest).toEqual({ date: '2027-02-01', balance: -600 });
  });

  it('counts a missed payment today', () => {
    const missed = {
      ...rent,
      next_date: '2026-12-20',
      status: 'missed' as const,
    };
    const meta = { monthsFromToday: 0 };
    const report = balanceForecastReport(data, meta, [missed]);
    expect(report.points[0]?.balance).toBe(200);
  });

  it('moves a transfer from one account to the other', () => {
    const saving = { ...rent, payee: 'to-savings' };
    const meta = { monthsFromToday: 1, granularity: 'Monthly' } as const;
    const both = balanceForecastReport(data, meta, [saving]);
    expect(both.points.map(({ date, balance }) => [date, balance])).toEqual([
      ['2026-12-31', 1000],
      ['2027-01-26', 1000],
    ]);
    const accounts = ['savings'];
    const one = balanceForecastReport(data, { ...meta, accounts }, [saving]);
    expect(one.balance).toBe(800);
  });
});

describe('monteCarloReport', () => {
  const data = reportData([{ date: '2026-12-01', amount: 100_000 }]);

  it('empties the savings without luck, growth or inflation', () => {
    const report = monteCarloReport(data, {
      annualWithdrawal: 30_000,
      expectedReturnMean: 0,
      returnStdDev: 0,
      inflationMean: 0,
      simulationCount: 10,
    });
    expect(report.middle).toEqual({ yearsLasted: 3, savingsLeft: 0 });
    expect(report.successRate).toBe(0);
  });

  it('gives the same futures every time, best first', () => {
    const meta = { annualWithdrawal: 5000, simulationCount: 200 };
    const report = monteCarloReport(data, meta);
    expect(monteCarloReport(data, meta)).toEqual(report);
    expect(report.goodLuck.savingsLeft).toBeGreaterThan(
      report.badLuck.savingsLeft,
    );
  });
});
