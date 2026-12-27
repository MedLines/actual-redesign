import { useTranslation } from 'react-i18next';

import { ChoiceSetting } from '../../settings/ChoiceSetting';
import { PickSetting } from '../../settings/PickSetting';
import { SelectSetting } from '../../settings/SelectSetting';
import { SwitchSetting } from '../../settings/SwitchSetting';
import { useAccountPickGroups } from '../../settings/useAccountPickGroups';
import { ReportLayout } from '../../shared/ReportLayout';
import type { ReportPageProps } from '../../shared/reportProps';

import { BalanceForecastView } from './BalanceForecastView';
import { readForecastAccounts, withoutAccountChoice } from './forecastAccounts';
import { useBalanceForecastTable } from './useBalanceForecastTable';
import { useForecastSource } from './useForecastSource';

import { type BalanceForecastMeta, useAccounts } from '@/data';

const horizons = ['1', '3', '6', '12', '24'] as const;

export function BalanceForecastPage({
  meta,
  onChange,
  frame,
}: ReportPageProps<BalanceForecastMeta>) {
  const { t } = useTranslation();
  const table = useBalanceForecastTable(meta);
  const { data: accounts = [] } = useAccounts();
  const accountGroups = useAccountPickGroups();
  const { canUseBudget, isFromBudget } = useForecastSource(meta);
  const months = String(meta.monthsFromToday ?? 12);
  return (
    <ReportLayout
      frame={frame}
      filters={
        isFromBudget
          ? undefined
          : {
              value: {
                ...meta,
                conditions: withoutAccountChoice(meta.conditions),
              },
              onChange: filters =>
                onChange({
                  ...filters,
                  accounts: readForecastAccounts(meta, accounts),
                }),
              fields: ['account', 'payee', 'amount'],
            }
      }
      settings={
        <>
          {canUseBudget && (
            <SelectSetting
              label={t('Goes by')}
              value={isFromBudget ? 'tracking-budget' : 'schedules'}
              options={[
                { id: 'schedules', label: t('Schedules') },
                { id: 'tracking-budget', label: t('The budget') },
              ]}
              onChange={source => onChange({ source })}
            />
          )}
          <SelectSetting
            label={t('Look ahead')}
            value={horizons.find(id => id === months) ?? null}
            options={horizons.map(id => ({
              id,
              label: t('{{count}} months', {
                count: Number(id),
                defaultValue_one: '{{count}} month',
              }),
            }))}
            onChange={id => onChange({ monthsFromToday: Number(id) })}
          />
          {!isFromBudget && (
            <>
              <PickSetting
                name="accounts"
                label={t('Accounts')}
                groups={accountGroups}
                value={readForecastAccounts(meta, accounts)}
                onChange={picked =>
                  onChange({
                    accounts: picked,
                    conditions: withoutAccountChoice(meta.conditions),
                  })
                }
              />
              <ChoiceSetting
                label={t('Interval')}
                value={meta.granularity ?? 'Daily'}
                choices={[
                  { id: 'Daily', label: t('Daily') },
                  { id: 'Monthly', label: t('Monthly') },
                ]}
                onChange={granularity => onChange({ granularity })}
              />
              <SwitchSetting
                label={t('Count usual spending')}
                isSelected={meta.includeUsualSpending ?? false}
                onChange={includeUsualSpending =>
                  onChange({ includeUsualSpending })
                }
              />
            </>
          )}
        </>
      }
      explanation={
        isFromBudget
          ? t(
              'Starts from what the accounts on your budget hold today, then adds for each month the income you planned and takes the spending you planned.',
            )
          : meta.includeUsualSpending
            ? t(
                'Starts from what your accounts hold today, then takes every schedule on its day. Usual spending is your average of the last 90 days, without what is scheduled.',
              )
            : t(
                'Starts from what your accounts hold today, then takes every schedule on its day.',
              )
      }
      table={table}
    >
      <BalanceForecastView meta={meta} size="page" />
    </ReportLayout>
  );
}
