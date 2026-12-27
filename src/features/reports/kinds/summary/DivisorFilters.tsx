import { useTranslation } from 'react-i18next';

import { readSubject, withSubject } from './summarySubject';

import type { SummaryContent } from '@/data';
import { SettingRow } from '@/design-system';
import { AppliedFilters, FilterMenu } from '@/features/transactions';

type PercentageContent = Extract<SummaryContent, { type: 'percentage' }>;

type DivisorFiltersProps = {
  content: PercentageContent;
  onChange: (content: PercentageContent) => void;
};

/** The filters of what a percentage is taken of. The number itself has its own. */
export function DivisorFilters({ content, onChange }: DivisorFiltersProps) {
  const { t } = useTranslation();
  const { divisorConditions, divisorConditionsOp } = content;
  const { subject, own } = readSubject(divisorConditions, divisorConditionsOp);
  const filters = {
    value: { conditions: own, conditionsOp: divisorConditionsOp },
    onChange: withSubject(subject, next =>
      onChange({
        ...content,
        divisorConditions: next.conditions,
        divisorConditionsOp: next.conditionsOp,
      }),
    ),
    dialogName: 'divisor-filter',
  };
  return (
    <>
      <SettingRow label={t('Filters of what it is out of')}>
        <FilterMenu {...filters} />
      </SettingRow>
      {own.length > 0 && <AppliedFilters {...filters} surface="card" />}
    </>
  );
}
