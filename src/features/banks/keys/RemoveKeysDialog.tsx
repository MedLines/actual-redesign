import { useTranslation } from 'react-i18next';

import { ConfirmDialog } from '../ConfirmDialog';
import type { ProviderGuide } from '../useProviderGuides';

import { useAccounts, useBankActions } from '@/data';
import { toast } from '@/design-system';

type RemoveKeysDialogProps = {
  guide: ProviderGuide;
  isOpen: boolean;
  onClose: () => void;
};

export function RemoveKeysDialog({
  guide: { id, name },
  isOpen,
  onClose,
}: RemoveKeysDialogProps) {
  const { t } = useTranslation();
  const { data: accounts = [] } = useAccounts();
  const { resetBankProvider } = useBankActions();
  const count = accounts.filter(
    account => account.account_sync_source === id,
  ).length;
  return (
    <ConfirmDialog
      title={t('Remove the {{name}} keys?', { name })}
      explanation={
        count > 0
          ? t('{{count}} accounts stop syncing until you set it up again.', {
              count,
              defaultValue_one:
                '{{count}} account stops syncing until you set it up again.',
            })
          : t('You can set it up again at any time.')
      }
      confirmLabel={t('Remove')}
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={async () => {
        await resetBankProvider(id);
        toast({ text: t('The {{name}} keys are removed', { name }) });
      }}
    />
  );
}
