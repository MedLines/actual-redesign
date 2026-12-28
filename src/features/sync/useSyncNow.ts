import { useTranslation } from 'react-i18next';

import { useIsOnlyHere } from './useIsOnlyHere';

import { usePending, useServerActions } from '@/data';
import { toast } from '@/design-system';

/** Syncs with the server, and says what happened when a person asked for it. */
export function useSyncNow() {
  const { t } = useTranslation();
  const isOnlyHere = useIsOnlyHere();
  const { sync } = useServerActions();
  const { run, isPending } = usePending(sync);

  const syncNow = async () => {
    if (isOnlyHere) {
      toast({ text: t('Every change is already saved in this browser') });
      return;
    }
    try {
      await run();
    } catch {
      toast({
        kind: 'problem',
        text: t('Not synced. Your changes are saved in this browser.'),
      });
    }
  };
  return { syncNow, isPending };
}
