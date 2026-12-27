import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { ReportLayout } from '../../shared/ReportLayout';
import type { ReportPageProps } from '../../shared/reportProps';

import { SummaryFacts } from './SummaryFacts';
import { SummarySettings } from './SummarySettings';
import { readSubject, withSubject } from './summarySubject';
import { SummaryView } from './SummaryView';

import type { SummaryMeta } from '@/data';
import { Divider, theme } from '@/design-system';

const centerClass = css({
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  justifyContent: 'center',
  gap: theme.space[20],
  width: '100%',
  maxWidth: '265px',
  margin: '0 auto',
});

export function SummaryPage({
  meta,
  onChange,
  frame,
}: ReportPageProps<SummaryMeta>) {
  const { t } = useTranslation();
  const { subject, own } = readSubject(meta.conditions, meta.conditionsOp);
  const explanations = {
    avgPerDay: t(
      'The sum, divided by the days from the first transaction in the period to today.',
    ),
    sum: t('Everything that matches, added up.'),
    avgPerMonth: t(
      'The sum, divided by the months in the period. A month that is not over counts for the days it has had.',
    ),
    avgPerYear: t('The sum, divided by the years in the period.'),
    avgPerTransact: t('The sum, divided by the number of transactions.'),
    percentage: t(
      'The first sum as a share of the second. Each has its own filters.',
    ),
  };
  return (
    <ReportLayout
      frame={frame}
      filters={{
        value: { conditions: own, conditionsOp: meta.conditionsOp ?? 'and' },
        onChange: withSubject(subject, onChange),
      }}
      period={{
        value: meta.timeFrame,
        onChange: timeFrame => onChange({ timeFrame }),
      }}
      settings={<SummarySettings meta={meta} onChange={onChange} />}
      explanation={explanations[meta.content?.type ?? 'sum']}
    >
      <div className={centerClass}>
        <SummaryView meta={meta} size="page" />
        <Divider />
        <SummaryFacts meta={meta} />
      </div>
    </ReportLayout>
  );
}
