import { useTranslation } from 'react-i18next';

import { ReportContent } from '../../shared/ReportContent';
import type { ReportViewProps } from '../../shared/reportProps';
import { useChartHeight } from '../../shared/useChartHeight';
import { useOpenPath } from '../../shared/useOpenPath';

import { useMoneyFlowView } from './useMoneyFlowView';

import { type SankeyMeta, useMoneyFlow } from '@/data';
import { FlowChart } from '@/design-system';

/** What came in, and the share that each group and category took of it. */
export function MoneyFlowView({ meta, size }: ReportViewProps<SankeyMeta>) {
  const { t } = useTranslation();
  const openPath = useOpenPath();
  const height = useChartHeight(size);
  const query = useMoneyFlow(meta);
  const { sourceLabel, groupsOf, hrefOf } = useMoneyFlowView(meta);
  return (
    <ReportContent
      query={query}
      filters={meta}
      isEmpty={report => groupsOf(report).length === 0}
      emptyText={t('Spending shows up here, dollar by dollar.')}
    >
      {report => (
        <FlowChart
          label={t('Where the money went')}
          source={{ label: sourceLabel(report), value: report.total }}
          groups={groupsOf(report).map(({ parts, ...group }) => ({
            ...group,
            // More came back than went out, which takes no room.
            parts: parts?.filter(({ value }) => value > 0),
          }))}
          height={height}
          isShareShown={meta.showPercentages}
          onSelect={id => openPath(hrefOf(report, id))}
        />
      )}
    </ReportContent>
  );
}
