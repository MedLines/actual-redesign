import { useTranslation } from 'react-i18next';

import { ReportContent } from '../../shared/ReportContent';
import type { ReportViewProps } from '../../shared/reportProps';
import { usePeriodNames } from '../../shared/usePeriodNames';

import { readSubject } from './summarySubject';
import { useSubjectNames } from './useSubjectNames';

import { type SummaryMeta, type SummaryReport, useSummary } from '@/data';
import { AmountSummary } from '@/design-system';

/** One number out of all transactions. */
export function SummaryView({ meta, size }: ReportViewProps<SummaryMeta>) {
  const { t } = useTranslation();
  const { describe } = usePeriodNames();
  const { nameOf, isSpent } = useSubjectNames();
  const query = useSummary(meta);
  const { subject } = readSubject(meta.conditions, meta.conditionsOp);
  const { content } = meta;

  const explain = ({ type }: SummaryReport): string => {
    const name = nameOf(subject);
    if (type === 'percentage') {
      const divisor =
        content?.type === 'percentage'
          ? readSubject(content.divisorConditions, content.divisorConditionsOp)
          : undefined;
      const values = { name, of: nameOf(divisor?.subject ?? 'everything') };
      return divisor && divisor.own.length > 0
        ? t('{{name}}, out of: {{of}}, filtered', values)
        : t('{{name}}, out of: {{of}}', values);
    }
    const units = {
      sum: describe(meta.timeFrame, 'inSentence'),
      avgPerDay: t('a day'),
      avgPerMonth: t('per month'),
      avgPerYear: t('per year'),
      avgPerTransact: t('per transaction'),
    };
    return t('{{name}}, {{unit}}', { name, unit: units[type] });
  };

  return (
    <ReportContent
      query={query}
      filters={meta}
      emptyText={t('Nothing here yet.')}
    >
      {report => {
        const value = report.value ?? 0;
        const isPercentage = report.type === 'percentage';
        return (
          <AmountSummary
            title={nameOf(subject)}
            isTitleShown={false}
            align={size === 'page' ? 'center' : undefined}
            value={
              isPercentage
                ? Math.abs(value).toFixed(Math.abs(value) < 10 ? 1 : 0)
                : value * (isSpent(subject) ? -1 : 1)
            }
            unit={isPercentage ? '%' : undefined}
            detail={explain(report)}
          />
        );
      }}
    </ReportContent>
  );
}
