import { useTranslation } from 'react-i18next';

import { useOpenPath } from '../shared/useOpenPath';

import type { CustomReportChartProps } from './CustomReportChart';
import { trendOf } from './trendOf';
import { useCustomReportParts } from './useCustomReportParts';

import {
  ChartLegend,
  ColumnLanes,
  LineChart,
  type LineSeries,
  StackedColumnChart,
} from '@/design-system';

/** What can still be told apart in one chart. */
const MOST_SERIES = 6;
const LANES_ON_A_CARD = 4;

/** The rows of a report, interval by interval. */
export function CustomReportOverTime({
  report,
  result,
  size,
  height,
  isNarrow,
  isLegendShown,
  areValuesShown,
}: CustomReportChartProps) {
  const { t } = useTranslation();
  const openPath = useOpenPath();
  const isLanes =
    report.graphType === 'BarGraph' || report.graphType === 'TableGraph';
  const { partsOf, columnsOf, limit } = useCustomReportParts(
    report,
    isNarrow || isLanes,
  );
  const columns = columnsOf(result);
  const all = partsOf(result).flatMap(part =>
    part.parts.length > 0 ? part.parts : [part],
  );
  const label = t('Amounts of the report over time');
  const open = (id: string, columnId?: string) => {
    const column = result.intervals.find(
      ({ interval }) => interval === columnId,
    );
    openPath(all.find(part => part.id === id)?.hrefOf(column));
  };

  if (isLanes) {
    return (
      <ColumnLanes
        label={label}
        columns={columns}
        items={limit(all, size === 'card' ? LANES_ON_A_CARD : undefined).map(
          ({ value, ...lane }) => ({ ...lane, total: value }),
        )}
        onSelect={open}
      />
    );
  }

  const series = limit(all, Math.min(report.rowLimit ?? 99, MOST_SERIES));
  const isArea = report.graphType === 'AreaGraph';
  const trends = series.map(({ id, label: name, values }): LineSeries => ({
    id: `trend-${id}`,
    label: t('Trend of {{name}}', { name }),
    hue: 'gray',
    look: 'quiet',
    values: trendOf(values),
  }));
  return (
    <>
      {report.graphType === 'StackedBarGraph' ? (
        <StackedColumnChart
          label={label}
          columns={columns}
          series={series}
          height={height}
          areValuesShown={areValuesShown}
        />
      ) : (
        <LineChart
          label={label}
          kind={isArea ? 'area' : 'line'}
          points={columns}
          series={[
            ...(report.showTrendLines && !isArea ? trends : []),
            ...series,
          ]}
          height={height}
          areValuesShown={areValuesShown}
        />
      )}
      {isLegendShown && (
        <ChartLegend
          items={series.map(({ id, label: name, hue }) => ({
            id,
            label: name,
            hue,
          }))}
        />
      )}
    </>
  );
}
