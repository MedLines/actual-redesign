import { useState } from 'react';

import type { ProviderGuide } from '../useProviderGuides';

import { useBankActions, usePending } from '@/data';

/** What is typed for the keys of a service, and the way to save it. */
export function useSaveKeys(guide: ProviderGuide | null) {
  const { configureBankProvider } = useBankActions();
  const [values, setValues] = useState<Record<string, string>>({});
  const save = usePending(async () => {
    if (!guide) return;
    await configureBankProvider(guide.id, values);
    setValues({});
  });
  return {
    values,
    change: (next: Record<string, string>) => {
      save.reset();
      setValues(next);
    },
    isComplete: guide?.keys.every(({ id }) => values[id]?.trim()) ?? false,
    save: save.run,
    isPending: save.isPending,
    hasError: save.error !== null,
  };
}
