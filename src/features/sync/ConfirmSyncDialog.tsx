import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { usePending } from '@/data';
import { Button, Dialog, Text, toast } from '@/design-system';

type ConfirmSyncDialogProps = {
  title: string;
  children: ReactNode;
  confirmLabel: string;
  /** Said when it worked. */
  doneText: string;
  isOpen: boolean;
  onConfirm: () => Promise<void>;
  onClose: () => void;
};

/** Asks before one copy of the budget replaces another. */
export function ConfirmSyncDialog({
  title,
  children,
  confirmLabel,
  doneText,
  isOpen,
  onConfirm,
  onClose,
}: ConfirmSyncDialogProps) {
  const { t } = useTranslation();
  const confirm = usePending(onConfirm);
  const submit = async () => {
    await confirm.run();
    toast({ text: doneText });
    onClose();
  };
  return (
    <Dialog
      title={title}
      kind="alert"
      isOpen={isOpen}
      onOpenChange={onClose}
      actions={
        <>
          <Button size="large" onPress={onClose}>
            {t('Cancel')}
          </Button>
          <Button
            variant="main"
            size="large"
            isDisabled={confirm.isPending}
            onPress={() => {
              // What went wrong stands in the dialog.
              submit().catch(() => undefined);
            }}
          >
            {confirm.isPending ? t('Working…') : confirmLabel}
          </Button>
        </>
      }
    >
      <Text as="p" tone="mid">
        {children}
      </Text>
      {confirm.error && (
        <Text as="p" tone="negative">
          {t('That did not work, and nothing has changed. Try again.')}
        </Text>
      )}
    </Dialog>
  );
}
