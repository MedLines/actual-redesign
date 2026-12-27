import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import { type SyncFix, usePending, useServerActions } from '@/data';
import { toast } from '@/design-system';
import { paths, useDialog } from '@/navigation';

type FixButton = { label: string; run: () => void };

/** The button for each way to put a sync problem right. */
export function useSyncFixes() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { sync, repairSync, uploadBudget } = useServerActions();
  const createKey = useDialog('create-encryption-key');
  const unlock = useDialog('unlock-encryption');
  const reset = useDialog('reset-sync');
  const revert = useDialog('revert-to-server');

  const { run, isPending } = usePending(async (fix: () => Promise<void>) => {
    try {
      await fix();
      await sync();
      toast({ text: t('Syncing works again') });
    } catch {
      toast({
        kind: 'problem',
        text: t('That did not work. Your changes are saved on this device.'),
      });
    }
  });
  const directly = (fix: () => Promise<void>) => () => void run(fix);

  const buttons: Record<SyncFix, FixButton> = {
    repairSync: { label: t('Repair'), run: directly(repairSync) },
    uploadBudget: { label: t('Upload'), run: directly(uploadBudget) },
    sync: { label: t('Try again'), run: directly(sync) },
    resetSync: { label: t('Reset sync'), run: () => reset.open() },
    revertToServer: {
      label: t('Take it from the server'),
      run: () => revert.open(),
    },
    createEncryptionKey: {
      label: t('New password'),
      run: () => createKey.open(),
    },
    unlockEncryption: {
      label: t('Enter password'),
      run: () => unlock.open(),
    },
    signIn: { label: t('Sign in'), run: () => void navigate(paths.login()) },
  };
  return { buttons, isPending };
}
