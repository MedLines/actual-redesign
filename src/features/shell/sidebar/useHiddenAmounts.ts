import { usePreferenceActions, usePreferences } from '@/data';

/** Whether amounts are covered, for when someone looks along. */
export function useHiddenAmounts() {
  const { data: preferences } = usePreferences();
  const { setPreference } = usePreferenceActions();
  const areHidden = preferences?.isPrivacyEnabled === 'true';
  return {
    areHidden,
    toggle: () =>
      setPreference('isPrivacyEnabled', areHidden ? 'false' : 'true'),
  };
}
