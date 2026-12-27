import { useTranslation } from 'react-i18next';

import { useDevicePreferences, usePreferenceActions } from '@/data';

export type OverviewCardId = 'spending' | 'net-worth' | 'calendar';

/** Which cards of the overview are shown. This device remembers it. */
export function useOverviewCards() {
  const { t } = useTranslation();
  const { data: preferences } = useDevicePreferences();
  const { setDevicePreferences } = usePreferenceActions();
  const hidden = preferences?.['reports.hiddenCards'] ?? [];
  const isShown = (id: OverviewCardId) => !hidden.includes(id);
  const cards: { id: OverviewCardId; show: string; hide: string }[] = [
    {
      id: 'spending',
      show: t('Show where it went'),
      hide: t('Hide where it went'),
    },
    { id: 'net-worth', show: t('Show net worth'), hide: t('Hide net worth') },
    { id: 'calendar', show: t('Show calendar'), hide: t('Hide calendar') },
  ];
  return {
    isShown,
    choices: cards.map(({ id, show, hide }) => ({
      id,
      label: isShown(id) ? hide : show,
    })),
    toggle: (id: OverviewCardId) =>
      setDevicePreferences({
        'reports.hiddenCards': isShown(id)
          ? [...hidden, id]
          : hidden.filter(other => other !== id),
      }),
  };
}

export type OverviewCards = ReturnType<typeof useOverviewCards>;
