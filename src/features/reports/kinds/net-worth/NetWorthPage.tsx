import { useTranslation } from 'react-i18next';

import { ChoiceSetting } from '../../settings/ChoiceSetting';
import { SelectSetting } from '../../settings/SelectSetting';
import { ReportLayout } from '../../shared/ReportLayout';
import type { ReportPageProps } from '../../shared/reportProps';

import { NetWorthView } from './NetWorthView';
import { useNetWorthTable } from './useNetWorthTable';

import type { NetWorthMeta } from '@/data';

export function NetWorthPage({
  meta,
  onChange,
  frame,
}: ReportPageProps<NetWorthMeta>) {
  const { t } = useTranslation();
  const table = useNetWorthTable(meta);
  return (
    <ReportLayout
      frame={frame}
      filters={{ value: meta, onChange }}
      period={{
        value: meta.timeFrame,
        onChange: timeFrame => onChange({ timeFrame }),
      }}
      settings={
        <>
          <ChoiceSetting
            label={t('Draw as')}
            value={meta.mode ?? 'trend'}
            choices={[
              { id: 'trend', label: t('Trend') },
              { id: 'stacked', label: t('Stacked') },
            ]}
            onChange={mode => onChange({ mode })}
          />
          <SelectSetting
            label={t('Interval')}
            value={meta.interval ?? 'Monthly'}
            options={[
              { id: 'Daily', label: t('Daily') },
              { id: 'Weekly', label: t('Weekly') },
              { id: 'Monthly', label: t('Monthly') },
              { id: 'Yearly', label: t('Yearly') },
            ]}
            onChange={interval => onChange({ interval })}
          />
        </>
      }
      explanation={
        meta.mode === 'stacked'
          ? t(
              'Everything in your accounts, split by account. What you owe stands below the line.',
            )
          : t(
              'Everything in your accounts, minus what you owe, at the end of each day, week, month or year.',
            )
      }
      table={table}
    >
      <NetWorthView meta={meta} size="page" />
    </ReportLayout>
  );
}
