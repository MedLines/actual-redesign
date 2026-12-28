import { useTranslation } from 'react-i18next';

import { useDemoServer, useEncryptionStatus, useSyncStatus } from '@/data';
import { Button, SettingRow } from '@/design-system';
import { useDialog } from '@/navigation';

/** Whether the server only gets a locked copy of the budget. */
export function EncryptionRow() {
  const { t } = useTranslation();
  const { data: encryption } = useEncryptionStatus();
  const { data: sync } = useSyncStatus();
  const create = useDialog('create-encryption-key');
  const unlock = useDialog('unlock-encryption');
  // Nothing is kept anywhere else, so there is only on and off.
  const isDemo = useDemoServer() !== null;
  if (!encryption || !sync) return null;

  if (encryption.state === 'locked') {
    return (
      <SettingRow
        label={t('Encryption')}
        description={
          isDemo
            ? t('Locked')
            : t('Locked. This device needs the password to sync.')
        }
      >
        <Button size="small" onPress={() => unlock.open()}>
          {t('Enter password')}
        </Button>
      </SettingRow>
    );
  }
  if (encryption.state === 'unlocked') {
    return (
      <SettingRow
        label={t('Encryption')}
        description={
          isDemo ? t('On') : t('On. The server only has a locked copy.')
        }
      >
        <Button size="small" onPress={() => create.open()}>
          {t('New password')}
        </Button>
      </SettingRow>
    );
  }
  const isOnServer = sync.state !== 'local';
  return (
    <SettingRow
      label={t('Encryption')}
      description={
        isOnServer
          ? isDemo
            ? t('Off')
            : t('Off. The server can read this budget.')
          : t('Off. It is for budgets on a server.')
      }
    >
      {isOnServer && (
        <Button size="small" onPress={() => create.open()}>
          {t('Encrypt budget')}
        </Button>
      )}
    </SettingRow>
  );
}
