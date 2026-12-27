import { useTranslation } from 'react-i18next';

import { ChoiceSetting } from '../../settings/ChoiceSetting';
import { SelectSetting } from '../../settings/SelectSetting';
import { useMonthName } from '../../shared/useMonthName';

import type { SpendingSplit } from './useSpendingByPart';

import {
  type SpendingAverageRange,
  type SpendingMeta,
  type SpendingReport,
  useDates,
  useReportPeriod,
} from '@/data';
import { addMonths, monthOf, monthsFrom, previousMonth } from '@/lib/months';

type SpendingSettingsProps = {
  meta: SpendingMeta;
  report: SpendingReport | undefined;
  split: SpendingSplit;
  onChange: (changes: Partial<SpendingMeta>) => void;
  onSplitChange: (split: SpendingSplit) => void;
};

type AverageId = '3' | '6' | '12' | 'year-to-date' | 'all-time';

const averages: Record<AverageId, SpendingAverageRange> = {
  '3': { mode: 'last-n-months', months: 3 },
  '6': { mode: 'last-n-months', months: 6 },
  '12': { mode: 'last-n-months', months: 12 },
  'year-to-date': { mode: 'year-to-date' },
  'all-time': { mode: 'all-time' },
};

function averageIdOf(range: SpendingAverageRange | undefined): AverageId {
  if (!range) return '3';
  return range.mode === 'last-n-months' ? `${range.months}` : range.mode;
}

/** Which month is compared with what. */
export function SpendingSettings({
  meta,
  report,
  split,
  onChange,
  onSplitChange,
}: SpendingSettingsProps) {
  const { t } = useTranslation();
  const { today } = useDates();
  const monthName = useMonthName();
  const { data: period } = useReportPeriod();
  const thisMonth = monthOf(today);
  const earliestMonth = period?.earliestMonth ?? thisMonth;
  const month = report?.month ?? thisMonth;
  const mode = meta.mode ?? 'single-month';
  const compareTo = report?.comparedMonths[0] ?? previousMonth(month);
  const isLive = meta.isLive ?? false;

  const monthOptions = monthsFrom(
    compareTo < earliestMonth ? compareTo : earliestMonth,
    thisMonth,
  )
    .toReversed()
    .map(id => ({ id, label: monthName(id) }));
  const chooseMonth = (compare: string) =>
    onChange({
      isLive: false,
      compare,
      compareTo: compare === compareTo ? addMonths(compare, -1) : compareTo,
    });

  return (
    <>
      <SelectSetting
        label={t('Compare')}
        value={month}
        options={monthOptions}
        onChange={chooseMonth}
      />
      <SelectSetting
        label={t('With')}
        value={mode}
        options={[
          { id: 'single-month', label: t('Single month') },
          { id: 'budget', label: t('Budgeted') },
          { id: 'average', label: t('Average') },
        ]}
        onChange={value => onChange({ mode: value })}
      />
      {mode === 'single-month' && (
        <SelectSetting
          label={t('Month')}
          value={compareTo}
          options={monthOptions.filter(({ id }) => id !== month)}
          onChange={value =>
            onChange({ isLive: false, compare: month, compareTo: value })
          }
        />
      )}
      {mode === 'average' && (
        <SelectSetting
          label={t('Average of')}
          value={averageIdOf(meta.averageRange)}
          options={[
            { id: '3', label: t('Last 3 months') },
            { id: '6', label: t('Last 6 months') },
            { id: '12', label: t('Last 12 months') },
            { id: 'year-to-date', label: t('Year to date') },
            { id: 'all-time', label: t('All time') },
          ]}
          onChange={id => onChange({ averageRange: averages[id] })}
        />
      )}
      <SelectSetting
        label={t('Split by')}
        value={split}
        options={[
          { id: 'group', label: t('Groups') },
          { id: 'category', label: t('Categories') },
        ]}
        onChange={onSplitChange}
      />
      <ChoiceSetting
        label={t('Dates')}
        value={isLive ? 'live' : 'fixed'}
        choices={[
          { id: 'live', label: t('Live') },
          { id: 'fixed', label: t('Fixed') },
        ]}
        onChange={id =>
          onChange(
            id === 'live'
              ? { isLive: true }
              : { isLive: false, compare: month, compareTo },
          )
        }
      />
    </>
  );
}
