import { useTranslation } from 'react-i18next';

import { ReportContent } from '../../shared/ReportContent';
import type { ReportViewProps } from '../../shared/reportProps';
import { useChartHeight } from '../../shared/useChartHeight';
import { useIntervalAxis } from '../../shared/useIntervalAxis';

import { intervalOfGranularity } from './intervalOfGranularity';

import {
  type AgeOfMoneyMeta,
  type AgeOfMoneyReport,
  useAgeOfMoney,
} from '@/data';
import { AmountSummary, ColumnChart } from '@/design-system';

/** How many days money waits before it is spent. */
export function AgeOfMoneyView({
  meta,
  size,
  isNarrow,
}: ReportViewProps<AgeOfMoneyMeta>) {
  const { t } = useTranslation();
  const axisOf = useIntervalAxis(isNarrow);
  const height = useChartHeight(size);
  const query = useAgeOfMoney(meta);
  const interval = intervalOfGranularity[meta.granularity ?? 'monthly'];
  const inDays = (count: number) =>
    t('{{count}} days', { count, defaultValue_one: '{{count}} day' });

  const beforeNames = {
    daily: t('the day before'),
    weekly: t('the week before'),
    monthly: t('the month before'),
  };

  const compare = ({ points }: AgeOfMoneyReport): string => {
    const age = points.at(-1)?.age;
    const before = points.at(-2)?.age;
    if (age === undefined || before === undefined) return t('Just started');
    const past = beforeNames[meta.granularity ?? 'monthly'];
    if (age === before) return t('The same as {{past}}', { past });
    const difference = inDays(Math.abs(age - before));
    return age > before
      ? t('{{difference}} older than {{past}}', { difference, past })
      : t('{{difference}} younger than {{past}}', { difference, past });
  };

  return (
    <ReportContent
      query={query}
      filters={meta}
      isEmpty={({ age }) => age === null}
      emptyText={t('Needs some income and some spending.')}
    >
      {report => {
        const names = axisOf(
          report.points.map(point => point.interval),
          interval,
        );
        const age = report.age ?? 0;
        return (
          <>
            <AmountSummary
              title={t('Age of money')}
              isTitleShown={false}
              value={String(age)}
              unit={t('days', { count: age, defaultValue_one: 'day' })}
              detail={
                report.hasTooLittleIncome
                  ? t('More was spent than came in, so this is a part of it')
                  : compare(report)
              }
            />
            <ColumnChart
              label={t('Age of money over time')}
              hue="sea"
              height={height}
              formatValue={inDays}
              columns={report.points.map((point, index) => ({
                id: point.interval,
                label: names[index]?.label ?? '',
                axisLabel: names[index]?.axisLabel,
                value: point.age,
                isCurrent: index === report.points.length - 1,
              }))}
            />
          </>
        );
      }}
    </ReportContent>
  );
}
