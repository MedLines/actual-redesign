import { useTranslation } from 'react-i18next';

import {
  useDemoServer,
  usePending,
  useServerActions,
  useServerStatus,
  useSyncStatus,
} from '@/data';
import { Button, SettingRow, toast } from '@/design-system';
import { paths } from '@/navigation';

/** For a budget that is only on this device: how to have it on others too. */
export function SyncRow() {
  const { t } = useTranslation();
  const { data: sync } = useSyncStatus();
  const { data: server } = useServerStatus();
  const { uploadBudget } = useServerActions();
  const upload = usePending(uploadBudget);
  // A made-up server would only look as if it kept the budget.
  const isDemo = useDemoServer() !== null;
  if (sync?.state !== 'local' || !server || isDemo) return null;

  const start = async () => {
    try {
      await upload.run();
      toast({ text: t('The budget is on the server') });
    } catch {
      toast({
        kind: 'problem',
        text: t('The upload did not work. Try again.'),
      });
    }
  };
  return (
    <SettingRow
      label={t('Sync')}
      description={t('This budget is only in this browser')}
    >
      {server.state === 'online' && server.signedIn ? (
        <Button
          size="small"
          isDisabled={upload.isPending}
          onPress={() => void start()}
        >
          {upload.isPending ? t('Uploading…') : t('Start syncing')}
        </Button>
      ) : (
        <Button
          size="small"
          href={server.state === 'online' ? paths.login() : paths.server()}
        >
          {server.state === 'online' ? t('Sign in') : t('Set up a server')}
        </Button>
      )}
    </SettingRow>
  );
}
