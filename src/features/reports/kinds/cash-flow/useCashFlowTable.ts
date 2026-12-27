import { useTranslation } from 'react-i18next';

import type {
  ReportTableCell,
  ReportTableData,
} from '../../shared/reportTable';
import { useIntervalName } from '../../shared/useIntervalName';

import { cashFlowPart } from './cashFlowPart';

import { type CashFlowMeta, useCashFlow } from '@/data';

type Flow = { income: number; expenses: number; transfers: number };

export function useCashFlowTable(
  meta: CashFlowMeta,
): ReportTableData | undefined {
  const { t } = useTranslation();
  const intervalName = useIntervalName();
  const { data: report } = useCashFlow(meta);
  if (!report) return undefined;

  const { points, interval } = report;
  const hasTransfers = points.some(point => point.transfers !== 0);
  const cellsOf = (
    { income, expenses, transfers }: Flow,
    period: { start?: string; end?: string },
  ): Record<string, ReportTableCell> => {
    const link = (part: 'income' | 'expenses' | 'transfers', amount: number) =>
      amount === 0
        ? { amount }
        : { amount, href: cashFlowPart({ filters: meta, part, ...period }) };
    return {
      income: link('income', income),
      expenses: link('expenses', expenses),
      transfers: link('transfers', transfers),
      net: { amount: income + expenses + transfers },
    };
  };

  return {
    label: t('Money in and out over time'),
    columns: [
      { id: 'interval', label: interval === 'Daily' ? t('Day') : t('Month') },
      { id: 'income', label: t('Income') },
      { id: 'expenses', label: t('Expenses') },
      ...(hasTransfers ? [{ id: 'transfers', label: t('Transfers') }] : []),
      ...(meta.showBalance
        ? [{ id: 'balance', label: t('Balance'), isWideOnly: true }]
        : []),
      { id: 'net', label: t('Net') },
    ],
    rows: points.toReversed().map(point => ({
      id: point.interval,
      cells: {
        interval: { text: intervalName(point.interval, interval).label },
        balance: { amount: point.balance },
        ...cellsOf(point, { start: point.interval }),
      },
    })),
    total: {
      id: 'total',
      cells: {
        interval: { text: t('Total') },
        ...cellsOf(report, {
          start: points[0]?.interval,
          end: points.at(-1)?.interval,
        }),
      },
    },
  };
}
