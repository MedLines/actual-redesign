import { useTranslation } from 'react-i18next';

import { PasswordDialog } from './PasswordDialog';

import { useDemoServer, useEncryptionStatus, useServerActions } from '@/data';
import { Text, toast } from '@/design-system';
import { useFormDialog } from '@/navigation';

/** Encrypts the open budget, gives it a new key, or gets the key it has. */
export function EncryptionDialogs() {
  const { t } = useTranslation();
  const { data: encryption } = useEncryptionStatus();
  const { createEncryptionKey, unlockEncryption, sync } = useServerActions();
  const create = useFormDialog('create-encryption-key');
  const unlock = useFormDialog('unlock-encryption');
  const isDemo = useDemoServer() !== null;
  const isEncrypted = encryption !== undefined && encryption.state !== 'off';

  return (
    <>
      <PasswordDialog
        key={`create-${create.key}`}
        title={isEncrypted ? t('New encryption password') : t('Encrypt budget')}
        submitLabel={isEncrypted ? t('Change password') : t('Encrypt budget')}
        pendingLabel={t('Encrypting…')}
        isOpen={create.isOpen}
        onClose={create.close}
        onSubmit={async password => {
          await createEncryptionKey(password);
          toast({
            text: isDemo
              ? t('Encryption is on')
              : t('The budget is encrypted on the server'),
          });
        }}
      >
        {!isDemo && (
          <Text as="p" tone="mid">
            {t(
              'The server then only holds a locked copy. The budget on this device stays readable.',
            )}
          </Text>
        )}
        <Text as="p" tone="mid">
          {isDemo
            ? t('Nobody can recover this password.')
            : t(
                'Nobody can recover this password. Your other devices ask for it the next time they open the budget.',
              )}
        </Text>
      </PasswordDialog>
      <PasswordDialog
        key={`unlock-${unlock.key}`}
        title={t('Enter the encryption password')}
        submitLabel={t('Unlock')}
        pendingLabel={t('Unlocking…')}
        isOpen={unlock.isOpen}
        onClose={unlock.close}
        onSubmit={async password => {
          await unlockEncryption(password);
          await sync();
          toast({ text: t('Syncing works again') });
        }}
      >
        <Text as="p" tone="mid">
          {isDemo
            ? t('This budget is encrypted.')
            : t(
                'This budget is encrypted. The password was set on another device.',
              )}
        </Text>
      </PasswordDialog>
    </>
  );
}
