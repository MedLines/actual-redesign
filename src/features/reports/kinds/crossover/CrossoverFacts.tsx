import { useTranslation } from 'react-i18next';

import { type CrossoverMeta, useCrossover } from '@/data';
import { Facts } from '@/design-system';

/** What the savings are and what they have to become. */
export function CrossoverFacts({ meta }: { meta: CrossoverMeta }) {
  const { t } = useTranslation();
  const { data: report } = useCrossover(meta);
  if (!report || report.targetSavings === null) return null;
  return (
    <Facts
      layout="columns"
      fraction="hide"
      facts={[
        {
          id: 'savings',
          label: t('Savings now'),
          value: report.currentSavings,
        },
        {
          id: 'target',
          label: t('Savings you need'),
          value: report.targetSavings,
        },
        {
          id: 'income',
          label: t('They pay a month'),
          value: report.targetIncome,
        },
      ]}
    />
  );
}
