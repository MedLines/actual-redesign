import { useTranslation } from 'react-i18next';

import { NumberSetting } from '../../settings/NumberSetting';
import { PickSetting } from '../../settings/PickSetting';
import { SelectSetting } from '../../settings/SelectSetting';
import { SwitchSetting } from '../../settings/SwitchSetting';
import { useAccountPickGroups } from '../../settings/useAccountPickGroups';
import { useCategoryPickGroups } from '../../settings/useCategoryPickGroups';
import { fromPercent, toPercent } from '../../shared/percent';

import { type CrossoverMeta, useCrossover, useMoney } from '@/data';
import { toCents, toUnits } from '@/lib/money';

type CrossoverSettingsProps = {
  meta: CrossoverMeta;
  onChange: (changes: Partial<CrossoverMeta>) => void;
};

/** What grows, what is taken out, and what counts as spending. */
export function CrossoverSettings({ meta, onChange }: CrossoverSettingsProps) {
  const { t } = useTranslation();
  const { settings } = useMoney();
  const { data: report } = useCrossover(meta);
  const accountGroups = useAccountPickGroups();
  const hasHidden = meta.showHiddenCategories ?? false;
  const categoryGroups = useCategoryPickGroups({ hasIncome: false, hasHidden });
  const { currency } = settings;
  const yearly = t('% a year');
  const growth = meta.estimatedReturn ?? report?.historicalReturn ?? null;
  return (
    <>
      <NumberSetting
        label={t('Savings grow')}
        unit={yearly}
        decimals={1}
        value={growth === null ? null : toPercent(growth)}
        onChange={value =>
          onChange({
            estimatedReturn: value === null ? null : fromPercent(value),
          })
        }
      />
      <NumberSetting
        label={t('You take out')}
        unit={yearly}
        decimals={1}
        min={0}
        value={toPercent(meta.safeWithdrawalRate ?? 0.04)}
        onChange={value =>
          onChange({ safeWithdrawalRate: fromPercent(value ?? 0) })
        }
      />
      <NumberSetting
        label={t('You put away')}
        unit={t('a month')}
        min={0}
        value={toUnits(meta.expectedContribution ?? 0, currency)}
        onChange={value =>
          onChange({
            expectedContribution:
              value === null ? null : toCents(value, currency),
          })
        }
      />
      <NumberSetting
        label={t('You will spend')}
        unit={t('% of today')}
        min={0}
        value={toPercent(meta.expenseAdjustmentFactor ?? 1)}
        onChange={value =>
          onChange({ expenseAdjustmentFactor: fromPercent(value ?? 100) })
        }
      />
      <SelectSetting
        label={t('A usual month')}
        value={meta.projectionType ?? 'hampel'}
        options={[
          { id: 'hampel', label: t('No odd months') },
          { id: 'median', label: t('The middle month') },
          { id: 'mean', label: t('The average') },
        ]}
        onChange={projectionType => onChange({ projectionType })}
      />
      <PickSetting
        name="accounts"
        label={t('Savings in')}
        groups={accountGroups}
        value={meta.incomeAccountIds}
        onChange={incomeAccountIds => onChange({ incomeAccountIds })}
      />
      <PickSetting
        name="categories"
        label={t('Spending in')}
        groups={categoryGroups}
        value={meta.expenseCategoryIds}
        onChange={expenseCategoryIds => onChange({ expenseCategoryIds })}
      />
      <SwitchSetting
        label={t('Hidden categories')}
        isSelected={hasHidden}
        onChange={showHiddenCategories => onChange({ showHiddenCategories })}
      />
    </>
  );
}
