import { useTranslation } from 'react-i18next';

import {
  type BudgetFile,
  BudgetSourceError,
  useFileActions,
  usePending,
} from '@/data';
import { Button, Dialog, Text, toast } from '@/design-system';

type DeleteFileDialogProps = {
  file: BudgetFile;
  isOpen: boolean;
  onClose: () => void;
};

export function DeleteFileDialog({
  file,
  isOpen,
  onClose,
}: DeleteFileDialogProps) {
  const { t } = useTranslation();
  const { deleteBudget } = useFileActions();
  const remove = usePending(async (from: 'device' | 'server' | 'both') => {
    await deleteBudget(file, from);
    toast({ text: t('{{name}} is deleted', { name: file.name }) });
    onClose();
  });
  const isElsewhere =
    remove.error instanceof BudgetSourceError &&
    remove.error.code === 'budget-in-use';
  const isOnBoth =
    file.id !== null && file.cloudFileId !== null && !file.isSample;
  const run = (from: 'device' | 'server' | 'both') => () => {
    // What went wrong stands in the dialog.
    remove.run(from).catch(() => undefined);
  };
  const explanation = () => {
    if (file.isSample) {
      return t(
        'It is one of the sample budgets. Start the sample again in Settings to get it back.',
      );
    }
    if (file.state === 'from-actual') {
      return t(
        'What you changed here goes with it, and that cannot be undone. Export it first to keep it. Your budget in Actual stays as it is.',
      );
    }
    if (file.cloudFileId === null) {
      return t('It is only in this browser. Deleting it cannot be undone.');
    }
    return isOnBoth
      ? t(
          'Deleting it from all devices cannot be undone. If only the copy on this device goes, you can download it again.',
        )
      : t('It is only on the server. Deleting it cannot be undone.');
  };

  return (
    <Dialog
      title={t('Delete {{name}}?', { name: file.name })}
      kind="alert"
      size="medium"
      isOpen={isOpen}
      onOpenChange={onClose}
      actions={
        <>
          <Button size="large" onPress={onClose}>
            {t('Cancel')}
          </Button>
          {isOnBoth && (
            <Button
              size="large"
              isDisabled={remove.isPending}
              onPress={run('device')}
            >
              {t('Only here')}
            </Button>
          )}
          <Button
            variant="main"
            size="large"
            isDisabled={remove.isPending}
            onPress={run(file.cloudFileId === null ? 'device' : 'both')}
          >
            {remove.isPending
              ? t('Deleting…')
              : isOnBoth
                ? t('Everywhere')
                : t('Delete')}
          </Button>
        </>
      }
    >
      <Text as="p" tone="mid">
        {explanation()}
      </Text>
      {remove.error && (
        <Text as="p" tone="negative">
          {isElsewhere
            ? t('It is open in another tab. Close that tab, then try again.')
            : t('It was not deleted. Try again.')}
        </Text>
      )}
    </Dialog>
  );
}
