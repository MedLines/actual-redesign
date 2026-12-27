import { useDevicePreferences, usePreferenceActions } from '@/data';

/** Which groups are folded, and whether hidden categories show. Kept on this device. */
export function useFolding() {
  const { data: preferences } = useDevicePreferences();
  const { setDevicePreferences } = usePreferenceActions();
  const folded = preferences?.['budget.collapsed'] ?? [];
  const showsHidden = preferences?.['budget.showHiddenCategories'] ?? false;
  const setFolded = (groupIds: string[]) =>
    void setDevicePreferences({ 'budget.collapsed': groupIds });

  return {
    showsHidden,
    toggleHidden: () =>
      void setDevicePreferences({
        'budget.showHiddenCategories': !showsHidden,
      }),
    isOpen: (groupId: string) => !folded.includes(groupId),
    setFolded,
    toggle: (groupId: string) =>
      setFolded(
        folded.includes(groupId)
          ? folded.filter(id => id !== groupId)
          : [...folded, groupId],
      ),
  };
}
