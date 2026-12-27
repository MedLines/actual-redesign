import { useTranslation } from 'react-i18next';

import { Button, Dialog, FileButton, Text } from '@/design-system';
import { useDialog } from '@/navigation';

type ImportCardsDialogProps = { onImport: (file: File) => Promise<void> };

/** Takes the cards of a dashboard out of a file. */
export function ImportCardsDialog({ onImport }: ImportCardsDialogProps) {
  const { t } = useTranslation();
  const dialog = useDialog('import-dashboard');
  return (
    <Dialog
      title={t('Import cards')}
      size="small"
      isOpen={dialog.isOpen}
      onOpenChange={dialog.close}
      actions={
        <>
          <FileButton
            accepts={['.json']}
            variant="main"
            size="large"
            onChoose={file => {
              dialog.close();
              void onImport(file);
            }}
          >
            {t('Choose a file')}
          </FileButton>
          <Button size="large" onPress={dialog.close}>
            {t('Cancel')}
          </Button>
        </>
      }
    >
      <Text as="p" tone="mid">
        {t(
          'A dashboard that was exported here or in Actual. Its cards take the place of the ones on this dashboard.',
        )}
      </Text>
    </Dialog>
  );
}
