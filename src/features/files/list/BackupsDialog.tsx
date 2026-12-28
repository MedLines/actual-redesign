import { useTranslation } from 'react-i18next';

import {
  useBackups,
  useFileActions,
  useIsFromActual,
  usePending,
} from '@/data';
import {
  Button,
  Dialog,
  EmptyState,
  ItemList,
  ListItem,
  toast,
} from '@/design-system';
import { useFormDialog } from '@/navigation';

/** Earlier versions of the open budget, and the way back to one. */
export function BackupsDialog() {
  const { t, i18n } = useTranslation();
  const { isOpen, itemId, close } = useFormDialog('backups');
  const isFromActual = useIsFromActual();
  const { data: backups = [] } = useBackups(itemId ?? '');
  const { createBackup, loadBackup } = useFileActions();
  const create = usePending(createBackup);
  const load = usePending(async (backupId: string) => {
    await loadBackup(backupId);
    toast({
      text: t('The budget is back. How it was before is a backup now.'),
    });
    close();
  });
  const time = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  return (
    <Dialog
      title={t('Backups')}
      isOpen={isOpen && !isFromActual}
      onOpenChange={close}
      actions={
        <Button
          variant="main"
          size="large"
          isDisabled={create.isPending}
          onPress={async () => {
            await create.run();
            toast({ text: t('Backup made') });
          }}
        >
          {create.isPending ? t('Making a backup…') : t('Make a backup now')}
        </Button>
      }
    >
      {backups.length === 0 ? (
        <EmptyState icon="copy">
          {t(
            'A backup keeps the budget as it is now, in this browser. It goes when you clear the data of your browser.',
          )}
        </EmptyState>
      ) : (
        <ItemList label={t('Backups')}>
          {backups.map(({ id, createdAt }) => (
            <ListItem
              key={id}
              name={time.format(createdAt)}
              end={
                <Button
                  size="small"
                  isDisabled={load.isPending}
                  onPress={() => void load.run(id)}
                >
                  {t('Go back to this')}
                </Button>
              }
            />
          ))}
        </ItemList>
      )}
    </Dialog>
  );
}
