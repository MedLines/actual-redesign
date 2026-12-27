import { useTranslation } from 'react-i18next';

import { NumberSetting } from '../../settings/NumberSetting';
import { PickSetting } from '../../settings/PickSetting';
import { SelectSetting } from '../../settings/SelectSetting';
import { useAccountPickGroups } from '../../settings/useAccountPickGroups';
import { fromPercent, toPercent } from '../../shared/percent';

import { type MonteCarloMeta, useMoney, useMonteCarlo } from '@/data';
import { toCents, toUnits } from '@/lib/money';

type MonteCarloSettingsProps = {
  meta: MonteCarloMeta;
  onChange: (changes: Partial<MonteCarloMeta>) => void;
};

const futureCounts = ['100', '1000', '5000', '10000'] as const;

/** When work stops, what is spent then, and how good and bad the years can be. */
export function MonteCarloSettings({
  meta,
  onChange,
}: MonteCarloSettingsProps) {
  const { t } = useTranslation();
  const { settings } = useMoney();
  const { data: report } = useMonteCarlo(meta);
  const accountGroups = useAccountPickGroups();
  const { currency } = settings;
  const inYears = t('years');
  const aYear = t('a year');
  const percent = t('% a year');
  const count = String(meta.simulationCount ?? 1000);
  const toAmount = (value: number | null) =>
    value === null ? null : toCents(value, currency);
  return (
    <>
      <NumberSetting
        label={t('Stop working in')}
        unit={inYears}
        min={0}
        max={80}
        value={meta.yearsUntilStart ?? 0}
        onChange={value => onChange({ yearsUntilStart: value ?? 0 })}
      />
      <NumberSetting
        label={t('Money has to last')}
        unit={inYears}
        min={1}
        max={80}
        value={meta.years ?? 30}
        onChange={value => onChange({ years: value ?? 30 })}
      />
      <NumberSetting
        label={t('Savings grow')}
        unit={percent}
        decimals={1}
        value={toPercent(meta.expectedReturnMean ?? 0.06)}
        onChange={value =>
          onChange({ expectedReturnMean: fromPercent(value ?? 0) })
        }
      />
      <NumberSetting
        label={t('Give or take')}
        unit={percent}
        decimals={1}
        min={0}
        value={toPercent(meta.returnStdDev ?? 0.1)}
        onChange={value => onChange({ returnStdDev: fromPercent(value ?? 0) })}
      />
      <NumberSetting
        label={t('Prices rise')}
        unit={percent}
        decimals={1}
        value={toPercent(meta.inflationMean ?? 0.025)}
        onChange={value => onChange({ inflationMean: fromPercent(value ?? 0) })}
      />
      <NumberSetting
        label={t('You will spend')}
        unit={aYear}
        min={0}
        value={Math.round(toUnits(report?.annualWithdrawal ?? 0, currency))}
        onChange={value => onChange({ annualWithdrawal: toAmount(value) })}
      />
      <NumberSetting
        label={t('You put away')}
        unit={aYear}
        min={0}
        value={Math.round(toUnits(report?.annualContribution ?? 0, currency))}
        onChange={value => onChange({ annualContribution: toAmount(value) })}
      />
      <PickSetting
        name="accounts"
        label={t('Savings in')}
        groups={accountGroups}
        value={meta.accountIds}
        onChange={accountIds => onChange({ accountIds })}
      />
      <SelectSetting
        label={t('Futures')}
        value={futureCounts.find(id => id === count) ?? null}
        options={futureCounts.map(id => ({
          id,
          label: Number(id).toLocaleString(),
        }))}
        onChange={id => onChange({ simulationCount: Number(id) })}
      />
    </>
  );
}
