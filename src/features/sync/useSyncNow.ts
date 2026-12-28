import { useTranslation } from 'react-i18next';

import { useIsOnlyHere } from './useIsOnlyHere';

import { useIsFromActual, usePending, useServerActions } from '@/data';
import { toast } from '@/design-system';

/** Syncs with the server, and says what happened when a person asked for it. */
export function useSyncNow() {
  const { t } = useTranslation();
  const isOnlyHere = useIsOnlyHere();
  const isFromActual = useIsFromActual();
  const { sync } = useServerActions();
  const { run, isPending } = usePending(sync);

  const syncNow = async () => {
    const sayIsSaved = () =>
      toast({ text: t('Every change is already saved in this browser') });
    if (isOnlyHere && !isFromActual) {
      sayIsSaved();
      return;
    }
    try {
      await run();
      if (isFromActual) sayIsSaved();
    } catch {
      toast({
        kind: 'problem',
        text: isFromActual
          ? t('Your last changes were not saved.')
          : t('Not synced. Your changes are saved in this browser.'),
      });
    }
  };
  return { syncNow, isPending };
}
