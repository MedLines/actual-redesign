import { useTranslation } from 'react-i18next';

import { usePending } from '@/data';
import { Button, Dialog, Text } from '@/design-system';

type ConfirmDialogProps = {
  title: string;
  explanation: string;
  confirmLabel: string;
  isOpen: boolean;
  onConfirm: () => Promise<void>;
  onClose: () => void;
};

/** Asks before a connection to a bank stops. */
export function ConfirmDialog({
  title,
  explanation,
  confirmLabel,
  isOpen,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const { t } = useTranslation();
  const confirm = usePending(async () => {
    await onConfirm();
    onClose();
  });
  return (
    <Dialog
      title={title}
      kind="alert"
      isOpen={isOpen}
      onOpenChange={onClose}
      actions={
        <>
          <Button
            variant="main"
            size="large"
            isDisabled={confirm.isPending}
            onPress={() => {
              // What went wrong stands in the dialog.
              confirm.run().catch(() => undefined);
            }}
          >
            {confirmLabel}
          </Button>
          <Button size="large" onPress={onClose}>
            {t('Cancel')}
          </Button>
        </>
      }
    >
      <Text as="p" tone="mid">
        {explanation}
      </Text>
      {confirm.error && (
        <Text as="p" tone="negative">
          {t('That did not work. Try again.')}
        </Text>
      )}
    </Dialog>
  );
}
