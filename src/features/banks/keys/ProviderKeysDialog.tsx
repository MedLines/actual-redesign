import { useTranslation } from 'react-i18next';

import type { ProviderGuide } from '../useProviderGuides';

import { ProviderKeyFields } from './ProviderKeyFields';
import { useSaveKeys } from './useSaveKeys';

import { useAccounts, useBankProviders } from '@/data';
import { Button, Dialog, toast } from '@/design-system';
import { useSyncBanks } from '@/features/sync';

type ProviderKeysDialogProps = {
  guide: ProviderGuide;
  isOpen: boolean;
  onClose: () => void;
};

export function ProviderKeysDialog({
  guide,
  isOpen,
  onClose,
}: ProviderKeysDialogProps) {
  const { t } = useTranslation();
  const { data: providers = [] } = useBankProviders();
  const { data: accounts = [] } = useAccounts();
  const { syncBanks } = useSyncBanks();
  const keys = useSaveKeys(guide);
  const { name } = guide;
  const isConfigured = providers.some(
    ({ provider, configured }) => provider === guide.id && configured,
  );

  const submit = async () => {
    await keys.save();
    toast({ text: t('{{name}} is set up', { name }) });
    onClose();
    const waiting = accounts.filter(
      account =>
        account.account_sync_source === guide.id &&
        account.bank_sync_status === 'not-configured',
    );
    for (const { id } of waiting) await syncBanks(id);
  };
  return (
    <Dialog
      title={
        isConfigured
          ? t('Edit the keys of {{name}}', { name })
          : t('Set up {{name}}', { name })
      }
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={() => {
        // What went wrong stands below the fields.
        if (keys.isComplete) submit().catch(() => undefined);
      }}
      actions={
        <Button
          variant="main"
          size="large"
          type="submit"
          isFullWidth
          isDisabled={!keys.isComplete || keys.isPending}
        >
          {keys.isPending ? t('Saving…') : t('Save')}
        </Button>
      }
    >
      <ProviderKeyFields
        guide={guide}
        values={keys.values}
        hasError={keys.hasError}
        onChange={keys.change}
      />
    </Dialog>
  );
}
