import { useTranslation } from 'react-i18next';

import { useIsOnlyHere } from './useIsOnlyHere';
import { useSyncNow } from './useSyncNow';
import { useTimeAgo } from './useTimeAgo';

import { type SyncStatus, useIsReadOnly, useSyncStatus } from '@/data';
import type { IconName } from '@/design-system';

export type SyncLine = {
  icon: IconName;
  words: string;
  isProblem: boolean;
  /** Missing where there is nothing to sync with. */
  syncNow?: () => void;
  isPending: boolean;
};

function iconOf(state: SyncStatus['state']): IconName {
  switch (state) {
    case 'local':
      return 'devices';
    case 'syncing':
      return 'sync';
    case 'synced':
      return 'sync';
    case 'offline':
      return 'cloud-off';
    case 'error':
      return 'alert';
  }
}

/** Where the changes are now, in one line. `null` while it loads. */
export function useSyncLine(): SyncLine | null {
  const { t } = useTranslation();
  const { data: status } = useSyncStatus();
  const { syncNow, isPending } = useSyncNow();
  const timeAgo = useTimeAgo();
  const isReadOnly = useIsReadOnly();
  const isOnlyHere = useIsOnlyHere();
  if (!status) return null;

  const settled = isOnlyHere ? 'local' : status.state;
  const state = isPending ? 'syncing' : settled;
  const words = () => {
    switch (state) {
      case 'syncing':
        return t('Syncing…');
      case 'local':
        return isReadOnly
          ? t('Read only, in this browser')
          : t('Saved only in this browser');
      case 'offline':
        return t('Offline, saved here');
      case 'error':
        return t('Not synced');
      case 'synced':
        return status.state !== 'synced' || status.lastSyncedAt === null
          ? t('Not synced yet')
          : t('Synced {{when}}', { when: timeAgo(status.lastSyncedAt) });
    }
  };
  return {
    icon: iconOf(state),
    words: words(),
    isProblem: state === 'error',
    syncNow: state === 'local' ? undefined : () => void syncNow(),
    isPending,
  };
}
