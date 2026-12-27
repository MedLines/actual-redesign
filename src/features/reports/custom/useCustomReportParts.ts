import { useTranslation } from 'react-i18next';

import { type IntervalLabel, useIntervalAxis } from '../shared/useIntervalAxis';
import { withShades } from '../shared/withShades';

import { transactionsOfRow } from './customReportRows';
import { useRowLook } from './useRowLook';

import {
  type CustomReportInterval,
  type CustomReportResult,
  type CustomReportRow,
  type NewCustomReport,
} from '@/data';
import type { Hue, LineSeries } from '@/design-system';
import { sum } from '@/lib/money';

/** The id of the row that stands for those past the limit. */
export const REST = 'rest';

export type ReportPart = {
  id: string;
  label: string;
  hue: Hue;
  /** Tells it from the others of its hue in one chart. */
  shade?: LineSeries['shade'];
  value: number;
  /** One for each interval. */
  values: number[];
  /** What it is made of, when groups show their categories. */
  parts: ReportPart[];
  hrefOf: (interval?: CustomReportInterval) => string | undefined;
};

/** Puts words, colours and addresses to the rows of a custom report. */
export function useCustomReportParts(
  report: NewCustomReport,
  isNarrow?: boolean,
) {
  const { t } = useTranslation();
  const { nameOf, hueOf } = useRowLook();
  const axisOf = useIntervalAxis(isNarrow);

  const toPart = (
    row: CustomReportRow,
    index: number,
    result: CustomReportResult,
  ): ReportPart => ({
    id: row.id,
    label: nameOf(row),
    hue: hueOf(row, index),
    value: row.value,
    values: row.intervals.map(({ value }) => value),
    parts: (row.categories ?? []).map((category, position) =>
      toPart(category, position, result),
    ),
    hrefOf: interval => transactionsOfRow(report, row, interval ?? result),
  });

  const columnsOf = ({
    intervals,
  }: CustomReportResult): (IntervalLabel & { id: string })[] => {
    const names = axisOf(
      intervals.map(({ interval }) => interval),
      report.interval,
    );
    return intervals.map(({ interval }, index) => ({
      id: interval,
      label: names[index]?.label ?? '',
      axisLabel: names[index]?.axisLabel,
    }));
  };

  return {
    columnsOf,
    partsOf: (result: CustomReportResult): ReportPart[] => {
      if (report.groupBy !== 'Interval') {
        return result.rows.map((row, index) => toPart(row, index, result));
      }
      const columns = columnsOf(result);
      return result.intervals.map((interval, index) => ({
        id: interval.interval,
        label: columns[index]?.label ?? '',
        hue: 'sky',
        value: interval.value,
        values: [interval.value],
        parts: [],
        hrefOf: () => transactionsOfRow(report, null, interval),
      }));
    },
    /** Keeps the first few, puts the others together at the end, and gives each its colour in the chart. */
    limit: (
      parts: readonly ReportPart[],
      most = report.rowLimit ?? parts.length,
    ): ReportPart[] => {
      if (parts.length <= most + 1) return withShades(parts);
      const rest = parts.slice(most);
      return withShades([
        ...parts.slice(0, most),
        {
          id: REST,
          label: t('{{count}} more', { count: rest.length }),
          hue: 'gray',
          value: sum(rest.map(({ value }) => value)),
          values: (rest[0]?.values ?? []).map((_, index) =>
            sum(rest.map(({ values }) => values[index] ?? 0)),
          ),
          parts: [],
          hrefOf: () => undefined,
        },
      ]);
    },
  };
}
