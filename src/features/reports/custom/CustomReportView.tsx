import { useTranslation } from 'react-i18next';

import { ReportContent } from '../shared/ReportContent';
import type { ReportSize } from '../shared/reportProps';
import { useChartHeight } from '../shared/useChartHeight';

import { CustomReportChart } from './CustomReportChart';
import { useReportParts } from './useReportParts';
import { useReportWords } from './useReportWords';

import { type NewCustomReport, useCustomReport } from '@/data';
import { AmountSummary } from '@/design-system';

type CustomReportViewProps = {
  report: NewCustomReport;
  size: ReportSize;
  isNarrow?: boolean;
};

/** What a report of your own adds up to, and its chart. */
export function CustomReportView({
  report,
  size,
  isNarrow,
}: CustomReportViewProps) {
  const { t } = useTranslation();
  const { totalLabel } = useReportWords();
  const parts = useReportParts(report);
  const isPage = size === 'page';
  const height = useChartHeight(size);
  const query = useCustomReport(report);
  const isOnlyTable = report.graphType === 'TableGraph' && isPage;
  return (
    <ReportContent
      query={query}
      filters={report}
      isEmpty={({ rows, intervals, total }) =>
        total.value === 0 &&
        rows.length === 0 &&
        intervals.every(({ value }) => value === 0)
      }
      emptyText={t('There is nothing in this period.')}
    >
      {result => (
        <>
          {(!isPage || isOnlyTable || parts.isSummaryShown) && (
            <AmountSummary
              title={totalLabel(report)}
              isTitleShown={false}
              value={result.total.value}
              tone="negative"
              detail={totalLabel(report)}
            />
          )}
          {!isOnlyTable && (
            <CustomReportChart
              report={report}
              result={result}
              size={size}
              height={height}
              isNarrow={isNarrow}
              isLegendShown={!isPage || parts.isLegendShown}
              areValuesShown={isPage && parts.areValuesShown}
            />
          )}
        </>
      )}
    </ReportContent>
  );
}
