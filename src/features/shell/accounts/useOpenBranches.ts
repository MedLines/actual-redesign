import { useDevicePreferences, usePreferenceActions } from '@/data';

/** Which parts of the account list are unfolded. */
export function useOpenBranches() {
  const { data: preferences } = useDevicePreferences();
  const { setDevicePreferences } = usePreferenceActions();
  const saved = preferences?.['sidebar.accountsOpenState'] ?? {};
  const isOpen = (key: string) => saved[key] ?? true;
  const setOpen = (keys: readonly string[], open: boolean) =>
    setDevicePreferences({
      'sidebar.accountsOpenState': {
        ...saved,
        ...Object.fromEntries(keys.map(key => [key, open])),
      },
    });
  return {
    isOpen,
    setOpen,
    toggle: (key: string) => setOpen([key], !isOpen(key)),
  };
}
