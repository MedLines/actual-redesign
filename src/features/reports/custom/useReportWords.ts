import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { TFunction } from 'i18next';

import { useRangeName } from '../shared/usePeriodNames';

import type {
  NewCustomReport,
  ReportBalanceType,
  ReportDateRange,
  ReportGroupBy,
  ReportInterval,
} from '@/data';

const rangeNames = (t: TFunction): [ReportDateRange, string, string][] => [
  ['This week', t('This week'), t('this week')],
  ['Last week', t('Last week'), t('last week')],
  ['Last 30 days', t('Last 30 days'), t('last 30 days')],
  ['This month', t('This month'), t('this month')],
  ['Last month', t('Last month'), t('last month')],
  ['Last 3 months', t('Last 3 months'), t('last 3 months')],
  ['6 months', t('6 months'), t('6 months')],
  ['Last 6 months', t('Last 6 months'), t('last 6 months')],
  ['Last 12 months', t('Last 12 months'), t('last 12 months')],
  ['Current quarter', t('Current quarter'), t('current quarter')],
  ['Previous quarter', t('Previous quarter'), t('previous quarter')],
  ['Year to date', t('Year to date'), t('year to date')],
  ['Last year', t('Last year'), t('last year')],
  ['Prior year to date', t('Prior year to date'), t('prior year to date')],
  ['All time', t('All time'), t('all time')],
];

/** The words for what a custom report is set to. */
export function useReportWords() {
  const { t } = useTranslation();
  const rangeName = useRangeName();
  return useMemo(() => {
    const ranges = rangeNames(t);
    const balances: Record<ReportBalanceType, string> = {
      Payment: t('Money out'),
      Deposit: t('Money in'),
      Net: t('Both, net'),
      'Net Payment': t('Net money out'),
      'Net Deposit': t('Net money in'),
      Budgeted: t('Budgeted'),
    };
    const totals: Record<ReportBalanceType, string> = {
      Payment: t('Went out'),
      Deposit: t('Came in'),
      Net: t('Net'),
      'Net Payment': t('Net out'),
      'Net Deposit': t('Net in'),
      Budgeted: t('Budgeted'),
    };
    const intervals: Record<ReportInterval, string> = {
      Daily: t('Day'),
      Weekly: t('Week'),
      Monthly: t('Month'),
      Quarterly: t('Quarter'),
      Yearly: t('Year'),
    };
    const splits: Record<ReportGroupBy, string> = {
      Category: t('Category'),
      Group: t('Group'),
      CategoryGroup: t('Category and group'),
      Payee: t('Payee'),
      Account: t('Account'),
      Tag: t('Tag'),
      Interval: t('Interval'),
    };
    const periodOf = (report: NewCustomReport, isInSentence = false) => {
      const range = ranges.find(([id]) => id === report.dateRange);
      if (report.isDateStatic || !range) {
        return rangeName(report.startDate, report.endDate);
      }
      return isInSentence ? range[2] : range[1];
    };
    const splitOf = ({ groupBy, interval }: NewCustomReport) =>
      groupBy === 'Interval' ? intervals[interval] : splits[groupBy];
    return {
      ranges: ranges.map(([id, label]) => ({ id, label })),
      balances,
      intervals,
      splits,
      periodOf,
      splitOf,
      /** `Went out, year to date` */
      totalLabel: (report: NewCustomReport) =>
        t('{{what}}, {{period}}', {
          what: totals[report.balanceType],
          period: periodOf(report, true),
        }),
      /** `Money out by payee, year to date` */
      summaryOf: (report: NewCustomReport) =>
        t('{{what}} by {{split}}, {{period}}', {
          what: balances[report.balanceType],
          split: splitOf(report).toLowerCase(),
          period: periodOf(report, true),
        }),
    };
  }, [t, rangeName]);
}
