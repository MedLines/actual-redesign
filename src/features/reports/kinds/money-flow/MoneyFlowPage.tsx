import { useTranslation } from 'react-i18next';

import { ChoiceSetting } from '../../settings/ChoiceSetting';
import { SelectSetting } from '../../settings/SelectSetting';
import { SwitchSetting } from '../../settings/SwitchSetting';
import { ReportLayout } from '../../shared/ReportLayout';
import type { ReportPageProps } from '../../shared/reportProps';

import { MoneyFlowView } from './MoneyFlowView';
import { MovedBetweenAccounts } from './MovedBetweenAccounts';
import { useMoneyFlowTable } from './useMoneyFlowTable';

import type { SankeyMeta } from '@/data';

const smallest = ['0', '1', '2', '3', '5', '10'] as const;

export function MoneyFlowPage({
  meta,
  onChange,
  frame,
}: ReportPageProps<SankeyMeta>) {
  const { t } = useTranslation();
  const table = useMoneyFlowTable(meta);
  const share = meta.categoryPercentage ?? 0;
  const isBudgeted = meta.mode === 'budgeted';
  const areAccountsApart = !isBudgeted && meta.groupAccounts === false;
  return (
    <ReportLayout
      frame={frame}
      filters={{
        value: meta,
        onChange,
        fields: isBudgeted ? ['category', 'category_group'] : undefined,
      }}
      period={{
        value: meta.timeFrame,
        onChange: timeFrame => onChange({ timeFrame }),
      }}
      settings={
        <>
          <ChoiceSetting
            label={t('Show')}
            value={meta.mode ?? 'spent'}
            choices={[
              { id: 'spent', label: t('Spent') },
              { id: 'budgeted', label: t('Budgeted') },
            ]}
            onChange={mode => onChange({ mode })}
          />
          <SwitchSetting
            label={t('Show percentages')}
            isSelected={meta.showPercentages ?? false}
            onChange={showPercentages => onChange({ showPercentages })}
          />
          {!isBudgeted && (
            <SwitchSetting
              label={t('Every account apart')}
              isSelected={areAccountsApart}
              onChange={isApart => onChange({ groupAccounts: !isApart })}
            />
          )}
          {areAccountsApart && (
            <SwitchSetting
              label={t('Show transfers')}
              isSelected={meta.showTransfers ?? false}
              onChange={showTransfers => onChange({ showTransfers })}
            />
          )}
          {/* Last, so the switch that takes them away stays under the pointer. */}
          {!areAccountsApart && (
            <>
              <SelectSetting
                label={t('Sort')}
                value={meta.categorySort ?? 'per-group'}
                options={[
                  { id: 'per-group', label: t('By group') },
                  { id: 'global', label: t('By size') },
                  { id: 'budget-order', label: t('As in the budget') },
                ]}
                onChange={categorySort => onChange({ categorySort })}
              />
              <SelectSetting
                label={t('Group small ones')}
                value={smallest.find(id => Number(id) === share) ?? null}
                options={smallest.map(id => ({
                  id,
                  label:
                    id === '0'
                      ? t('Never')
                      : t('Under {{percent}}%', { percent: id }),
                }))}
                onChange={id => onChange({ categoryPercentage: Number(id) })}
              />
            </>
          )}
        </>
      }
      explanation={
        isBudgeted
          ? t(
              'The top bar is what there was to budget. Under it, each group takes its share, and each category takes its share of the group.',
            )
          : areAccountsApart
            ? t(
                'The top bar is what came in. Under it, each account shows what went out of it, and under each account are the groups it paid for.',
              )
            : t(
                'The top bar is what came in. Under it, each group takes its share, and each category takes its share of the group.',
              )
      }
      table={table}
      more={
        areAccountsApart &&
        meta.showTransfers && <MovedBetweenAccounts meta={meta} />
      }
    >
      <MoneyFlowView meta={meta} size="page" />
    </ReportLayout>
  );
}
