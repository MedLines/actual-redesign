import { useTranslation } from 'react-i18next';

import type { ReportSize } from '../shared/reportProps';
import { useOpenPath } from '../shared/useOpenPath';

import { CustomReportLegend } from './CustomReportLegend';
import { CustomReportOverTime } from './CustomReportOverTime';
import { useCustomReportParts } from './useCustomReportParts';

import type { CustomReportResult, NewCustomReport } from '@/data';
import { BarList, ColumnChart, DonutChart, ShareBar } from '@/design-system';

/** What fits on a card, whatever the report asks for. */
const ROWS_ON_A_CARD = 4;

export type CustomReportChartProps = {
  report: NewCustomReport;
  result: CustomReportResult;
  size: ReportSize;
  height: 'fill' | 'page' | 'medium';
  isNarrow?: boolean;
  isLegendShown: boolean;
  /** Writes the amounts in the chart. */
  areValuesShown: boolean;
};

/** Draws a custom report the way it asks for. */
export function CustomReportChart(props: CustomReportChartProps) {
  const {
    report,
    result,
    size,
    height,
    isNarrow,
    isLegendShown,
    areValuesShown,
  } = props;
  const { t } = useTranslation();
  const openPath = useOpenPath();
  const { partsOf, columnsOf, limit } = useCustomReportParts(report, isNarrow);
  if (report.mode === 'time' && report.groupBy !== 'Interval') {
    return <CustomReportOverTime {...props} />;
  }

  const isCard = size === 'card';
  const all = partsOf(result);
  const label = t('Amounts of the report');
  const open = (id: string) =>
    openPath(
      all
        .flatMap(part => [part, ...part.parts])
        .find(part => part.id === id)
        ?.hrefOf(),
    );
  // Time has no largest few: every day or month has its place.
  if (report.groupBy === 'Interval') {
    const names = new Map(
      columnsOf(result).map(({ id, axisLabel }) => [id, axisLabel]),
    );
    return (
      <ColumnChart
        label={label}
        height={height}
        areValuesShown={areValuesShown}
        columns={all.map(({ id, label: name, value }) => ({
          id,
          label: name,
          value,
          axisLabel: names.get(id),
        }))}
        onSelect={open}
      />
    );
  }

  if (report.graphType === 'DonutGraph') {
    const shares = limit(
      all.filter(({ value }) => value > 0),
      isCard ? ROWS_ON_A_CARD : undefined,
    );
    return isCard ? (
      <ShareBar label={label} parts={shares} />
    ) : (
      <>
        <DonutChart
          label={label}
          totalLabel={t('Total')}
          areValuesShown={areValuesShown}
          parts={shares.map(({ parts, ...share }) => ({
            ...share,
            parts: parts.length > 0 ? parts : undefined,
          }))}
          onSelect={open}
        />
        {isLegendShown && <CustomReportLegend parts={shares} />}
      </>
    );
  }
  if (report.graphType === 'StackedBarGraph') {
    return (
      <ColumnChart
        label={label}
        height={height}
        areValuesShown={areValuesShown}
        columns={limit(all).map(({ id, label: name, value }) => ({
          id,
          label: name,
          value,
          axisLabel: name,
        }))}
        onSelect={open}
      />
    );
  }
  const rows = all.flatMap(part =>
    part.parts.length > 0 ? part.parts : [part],
  );
  return (
    <BarList
      label={label}
      items={limit(rows, isCard ? ROWS_ON_A_CARD : undefined)}
      height={height === 'fill' ? 'fill' : undefined}
      onSelect={open}
    />
  );
}
