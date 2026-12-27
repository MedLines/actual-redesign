import { useCallback, useState } from 'react';

import { useDevicePreferences, usePreferenceActions } from '@/data';

/** Which splits show their parts: all or none, as set for this device, apart from the ones turned by hand. */
export function useSplits() {
  const { data: preferences } = useDevicePreferences();
  const { setDevicePreferences } = usePreferenceActions();
  const areOpen = preferences?.['expand-splits'] ?? true;
  const [turned, setTurned] = useState<ReadonlySet<string>>(new Set());

  const toggle = useCallback(
    (id: string) =>
      setTurned(current => {
        const next = new Set(current);
        if (!next.delete(id)) next.add(id);
        return next;
      }),
    [],
  );
  return {
    areOpen,
    isOpen: (id: string) => areOpen !== turned.has(id),
    toggle,
    toggleAll: async () => {
      setTurned(new Set());
      await setDevicePreferences({ 'expand-splits': !areOpen });
    },
  };
}
