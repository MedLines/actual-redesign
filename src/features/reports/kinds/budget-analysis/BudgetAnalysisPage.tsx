import { useTranslation } from 'react-i18next';

import { ChoiceSetting } from '../../settings/ChoiceSetting';
import { SwitchSetting } from '../../settings/SwitchSetting';
import { ReportLayout } from '../../shared/ReportLayout';
import type { ReportPageProps } from '../../shared/reportProps';

import { BudgetAnalysisView } from './BudgetAnalysisView';
import { useBudgetAnalysisTable } from './useBudgetAnalysisTable';

import type { BudgetAnalysisMeta } from '@/data';

export function BudgetAnalysisPage({
  meta,
  onChange,
  frame,
}: ReportPageProps<BudgetAnalysisMeta>) {
  const { t } = useTranslation();
  const table = useBudgetAnalysisTable(meta);
  return (
    <ReportLayout
      frame={frame}
      filters={{
        value: meta,
        onChange,
        fields: ['category', 'category_group'],
      }}
      period={{
        value: meta.timeFrame,
        onChange: timeFrame => onChange({ timeFrame }),
      }}
      settings={
        <>
          <ChoiceSetting
            label={t('Draw as')}
            value={meta.graphType ?? 'Bar'}
            choices={[
              { id: 'Bar', label: t('Bars') },
              { id: 'Line', label: t('Lines') },
            ]}
            onChange={graphType => onChange({ graphType })}
          />
          <SwitchSetting
            label={t('Show balance')}
            isSelected={meta.showBalance ?? true}
            onChange={showBalance => onChange({ showBalance })}
          />
          <SwitchSetting
            label={t('Hidden categories')}
            isSelected={meta.showHiddenCategories ?? false}
            onChange={showHiddenCategories =>
              onChange({ showHiddenCategories })
            }
          />
        </>
      }
      explanation={
        meta.graphType === 'Line'
          ? t(
              'What you budgeted and spent each month. The balance is what your categories have left at the end of it.',
            )
          : t(
              'Each bar fills as the budget of the month is spent. Ticks are what was left at the end.',
            )
      }
      table={table}
    >
      <BudgetAnalysisView meta={meta} size="page" />
    </ReportLayout>
  );
}
