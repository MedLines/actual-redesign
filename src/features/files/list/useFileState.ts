import { useTranslation } from 'react-i18next';

import { type BudgetFileState, useServerStatus } from '@/data';
import type { IconName } from '@/design-system';

/** Where a budget is, in one or two words. */
export function useFileState(): (state: BudgetFileState) => {
  icon: IconName;
  words: string;
} {
  const { t } = useTranslation();
  const { data: server } = useServerStatus();
  const isSignedOut = server?.state === 'online' && !server.signedIn;
  return state => {
    switch (state) {
      case 'local':
        return { icon: 'copy', words: t('Only in this browser') };
      case 'from-actual':
        return { icon: 'copy', words: t('From Actual') };
      case 'remote':
        return { icon: 'cloud-download', words: t('Available for download') };
      case 'synced':
        return { icon: 'cloud-check', words: t('Synced') };
      case 'detached':
        return { icon: 'cloud-off', words: t('No longer on the server') };
      case 'broken':
        return { icon: 'alert', words: t('Not synced') };
      case 'unknown':
        return {
          icon: 'cloud-off',
          words: isSignedOut ? t('Not signed in') : t('Network unavailable'),
        };
    }
  };
}
