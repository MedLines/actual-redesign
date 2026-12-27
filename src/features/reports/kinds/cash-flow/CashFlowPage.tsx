import { useTranslation } from 'react-i18next';

import { SwitchSetting } from '../../settings/SwitchSetting';
import { ReportLayout } from '../../shared/ReportLayout';
import type { ReportPageProps } from '../../shared/reportProps';

import { CashFlowView } from './CashFlowView';
import { useCashFlowTable } from './useCashFlowTable';

import type { CashFlowMeta } from '@/data';

export function CashFlowPage({
  meta,
  onChange,
  frame,
}: ReportPageProps<CashFlowMeta>) {
  const { t } = useTranslation();
  const table = useCashFlowTable(meta);
  return (
    <ReportLayout
      frame={frame}
      filters={{ value: meta, onChange }}
      period={{
        value: meta.timeFrame,
        onChange: timeFrame => onChange({ timeFrame }),
      }}
      settings={
        <SwitchSetting
          label={t('Show balance')}
          isSelected={meta.showBalance ?? false}
          onChange={showBalance => onChange({ showBalance })}
        />
      }
      explanation={t(
        'Green is income, orange is expenses. Purple is what moved to or from accounts off your budget. Transfers between budget accounts cancel out.',
      )}
      table={table}
    >
      <CashFlowView meta={meta} size="page" />
    </ReportLayout>
  );
}
