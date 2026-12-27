import type { AccountView } from './accountView';

import { usePreferenceActions, usePreferences } from '@/data';

/** Whether the page has the chart of its balance. On unless switched off. */
export function useChartShown({ id }: AccountView) {
  const { data: preferences } = usePreferences();
  const { setPreference } = usePreferenceActions();
  const preference = `show-account-${id}-net-worth-chart` as const;
  const isShown = preferences?.[preference] !== 'false';
  return {
    isShown,
    toggle: () => setPreference(preference, isShown ? 'false' : 'true'),
  };
}
