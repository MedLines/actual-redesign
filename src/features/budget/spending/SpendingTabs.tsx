import { useTranslation } from 'react-i18next';

import { type SpendingView, useSpendingView } from './useSpendingView';

import { Segmented } from '@/design-system';

/** Chooses how to look at the spending. */
export function SpendingTabs() {
  const { t } = useTranslation();
  const [view, setView] = useSpendingView();
  const choices: { id: SpendingView; label: string }[] = [
    { id: 'so-far', label: t('So far') },
    { id: 'days', label: t('Days') },
    { id: 'biggest', label: t('Biggest') },
    { id: 'months', label: t('Months') },
  ];
  return (
    <Segmented
      label={t('Spending')}
      isFullWidth
      value={view}
      choices={choices}
      onChange={setView}
    />
  );
}
