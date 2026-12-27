import { useTranslation } from 'react-i18next';

import { SelectSetting } from '../../settings/SelectSetting';
import { ReportLayout } from '../../shared/ReportLayout';
import type { ReportPageProps } from '../../shared/reportProps';

import { AgeOfMoneyView } from './AgeOfMoneyView';
import { useAgeOfMoneyTable } from './useAgeOfMoneyTable';

import type { AgeOfMoneyMeta } from '@/data';

export function AgeOfMoneyPage({
  meta,
  onChange,
  frame,
}: ReportPageProps<AgeOfMoneyMeta>) {
  const { t } = useTranslation();
  const table = useAgeOfMoneyTable(meta);
  return (
    <ReportLayout
      frame={frame}
      filters={{ value: meta, onChange }}
      period={{
        value: meta.timeFrame,
        onChange: timeFrame => onChange({ timeFrame }),
      }}
      settings={
        <SelectSetting
          label={t('Interval')}
          value={meta.granularity ?? 'monthly'}
          options={[
            { id: 'daily', label: t('Daily') },
            { id: 'weekly', label: t('Weekly') },
            { id: 'monthly', label: t('Monthly') },
          ]}
          onChange={granularity => onChange({ granularity })}
        />
      }
      explanation={t(
        'When you spend, the oldest income goes first. Age is the days between getting that income and spending it. The number is the average of your last 10 expenses. A bar shows it on the last day of its month, week or day.',
      )}
      table={table}
    >
      <AgeOfMoneyView meta={meta} size="page" />
    </ReportLayout>
  );
}
