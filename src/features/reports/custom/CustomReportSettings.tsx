import { useTranslation } from 'react-i18next';

import { ChoiceSetting } from '../settings/ChoiceSetting';
import { PickSetting } from '../settings/PickSetting';
import { SelectSetting } from '../settings/SelectSetting';

import { CategoriesSetting } from './CategoriesSetting';
import { canLeaveOut } from './pickedCategories';
import { ReportPeriodButton } from './ReportPeriodButton';
import { useGraphNames } from './useGraphNames';
import { useReportWords } from './useReportWords';

import {
  type NewCustomReport,
  type ReportBalanceType,
  type ReportGroupBy,
  type ReportInterval,
  useTags,
} from '@/data';
import { SettingRow, useIsPhone } from '@/design-system';

type CustomReportSettingsProps = {
  report: NewCustomReport;
  onChange: (changes: Partial<NewCustomReport>) => void;
};

const limits = ['5', '10', '20', 'all'] as const;

const optionsFrom = <Id extends string>(names: Record<Id, string>) =>
  (Object.keys(names) as Id[]).map(id => ({ id, label: names[id] }));

/** Everything that decides what a report of your own shows. */
export function CustomReportSettings({
  report,
  onChange,
}: CustomReportSettingsProps) {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  const { balances, intervals, splits } = useReportWords();
  const graphs = useGraphNames(report);
  const { data: tags = [] } = useTags();
  const { tagScope, rowLimit } = report;
  return (
    <>
      <ChoiceSetting
        label={t('Mode')}
        value={report.mode}
        choices={[
          { id: 'total', label: t('Total') },
          { id: 'time', label: t('Over time') },
        ]}
        onChange={mode => onChange({ mode, graphType: 'BarGraph' })}
      />
      <SelectSetting<ReportBalanceType>
        label={t('Show')}
        value={report.balanceType}
        options={optionsFrom(balances)}
        onChange={balanceType => onChange({ balanceType })}
      />
      <SelectSetting<ReportGroupBy>
        label={t('Split by')}
        value={report.groupBy}
        options={optionsFrom(splits).filter(
          ({ id }) =>
            report.balanceType !== 'Budgeted' ||
            !['Payee', 'Account', 'Tag'].includes(id),
        )}
        onChange={groupBy => onChange({ groupBy })}
      />
      {report.groupBy === 'Tag' && tags.length > 0 && (
        <PickSetting
          name="tags"
          label={t('Tags')}
          groups={[
            {
              id: 'tags',
              items: tags.map(({ id, tag }) => ({ id, label: tag })),
            },
          ]}
          value={tagScope.mode === 'selected' ? tagScope.tagIds : undefined}
          onChange={tagIds =>
            onChange({
              tagScope: tagIds ? { mode: 'selected', tagIds } : { mode: 'all' },
            })
          }
        />
      )}
      <SelectSetting<ReportInterval>
        label={t('Interval')}
        value={report.interval}
        options={optionsFrom(intervals)}
        onChange={interval => onChange({ interval })}
      />
      {!isPhone && (
        <SettingRow label={t('Period')}>
          <ReportPeriodButton
            report={report}
            surface="card"
            onChange={onChange}
          />
        </SettingRow>
      )}
      <SelectSetting
        label={t('Draw as')}
        value={report.graphType}
        options={graphs}
        onChange={graphType => onChange({ graphType })}
      />
      {/* Time stands in its own order, and all of it. */}
      {report.groupBy !== 'Interval' && (
        <>
          <SelectSetting
            label={t('Sort')}
            value={report.sortBy}
            options={[
              { id: 'desc', label: t('Largest first') },
              { id: 'asc', label: t('Smallest first') },
              { id: 'name', label: t('By name') },
              { id: 'budget', label: t('As in the budget') },
            ]}
            onChange={sortBy => onChange({ sortBy })}
          />
          <SelectSetting
            label={t('How many')}
            value={
              rowLimit === undefined
                ? 'all'
                : (limits.find(id => id === String(rowLimit)) ?? null)
            }
            options={limits.map(id => ({
              id,
              label:
                id === 'all'
                  ? t('All of them')
                  : t('First {{number}}', { number: id }),
            }))}
            onChange={id =>
              onChange({ rowLimit: id === 'all' ? undefined : Number(id) })
            }
          />
        </>
      )}
      {canLeaveOut(report) && (
        <CategoriesSetting report={report} onChange={onChange} />
      )}
    </>
  );
}
