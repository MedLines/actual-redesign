import { useTranslation } from 'react-i18next';

import type { ReportTableCell, ReportTableData } from '../shared/reportTable';
import { useIntervalName } from '../shared/useIntervalName';

import { transactionsOfRow } from './customReportRows';
import { type ReportPart, useCustomReportParts } from './useCustomReportParts';
import { useReportWords } from './useReportWords';

import { type NewCustomReport, useCustomReport } from '@/data';
import { formatMonth } from '@/lib/months';

const MONTHS_IN_A_YEAR = 12;

export function useCustomReportTable(
  report: NewCustomReport,
): ReportTableData | undefined {
  const { t } = useTranslation();
  const { splitOf } = useReportWords();
  const intervalName = useIntervalName();
  const { partsOf, columnsOf } = useCustomReportParts(report);
  const { data: result } = useCustomReport(report);
  if (!result) return undefined;

  const { intervals, total } = result;
  const isByInterval = report.groupBy === 'Interval';
  const columns = isByInterval ? [] : columnsOf(result);
  const parts = partsOf(result);

  // The same month twice needs its year.
  const needsYear =
    report.interval === 'Monthly' && columns.length > MONTHS_IN_A_YEAR;
  const columnName = (start: string) =>
    needsYear
      ? formatMonth(start, 'MMM yy')
      : intervalName(start, report.interval).axisLabel;

  const hasAverage = report.mode === 'time' && columns.length > 1;
  const averageOf = (amount: number): ReportTableCell => ({
    amount: Math.round(amount / columns.length),
    isWhole: true,
  });

  const rowOf = (part: ReportPart) => {
    const cells: Record<string, ReportTableCell> = {
      name: { text: part.label },
      total: { amount: part.value, href: part.hrefOf() },
    };
    columns.forEach(({ id }, index) => {
      const amount = part.values[index] ?? 0;
      if (amount === 0) return;
      cells[id] = {
        amount,
        isWhole: true,
        href: part.hrefOf(intervals[index]),
      };
    });
    if (hasAverage) cells.average = averageOf(part.value);
    return { id: part.id, cells };
  };
  const totalCells: Record<string, ReportTableCell> = {
    name: { text: t('Total') },
    total: {
      amount: total.value,
      href: transactionsOfRow(report, null, result),
    },
  };
  columns.forEach(({ id }, index) => {
    const interval = intervals[index];
    if (!interval) return;
    totalCells[id] = {
      amount: interval.value,
      isWhole: true,
      href: transactionsOfRow(report, null, interval),
    };
  });

  if (hasAverage) totalCells.average = averageOf(total.value);

  return {
    label: t('Amounts of the report'),
    columns: [
      { id: 'name', label: splitOf(report) },
      ...columns.map(({ id }) => ({ id, label: columnName(id) })),
      ...(hasAverage ? [{ id: 'average', label: t('Average') }] : []),
      { id: 'total', label: t('Total') },
    ],
    rows: parts.flatMap(part => [
      rowOf(part),
      ...part.parts.map(child => ({ ...rowOf(child), isPart: true })),
    ]),
    total: { id: 'total', cells: totalCells },
  };
}
