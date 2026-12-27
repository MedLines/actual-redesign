import { useTranslation } from 'react-i18next';

import { usePending, useServerActions, useSyncStatus } from '@/data';
import { toast } from '@/design-system';

/** Syncs with the server, and says what happened when a person asked for it. */
export function useSyncNow() {
  const { t } = useTranslation();
  const { data: status } = useSyncStatus();
  const { sync } = useServerActions();
  const { run, isPending } = usePending(sync);

  const syncNow = async () => {
    if (status?.state === 'local') {
      toast({ text: t('Every change is already saved on this device') });
      return;
    }
    try {
      await run();
    } catch {
      toast({
        kind: 'problem',
        text: t('Not synced. Your changes are saved on this device.'),
      });
    }
  };
  return { syncNow, isPending };
}
