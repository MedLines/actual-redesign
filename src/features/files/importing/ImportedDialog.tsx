import { useTranslation } from 'react-i18next';

import { useImportFacts } from './useImportFacts';

import { type ImportedBudget, useIsReadOnly } from '@/data';
import { Button, Dialog, Facts, Heading, Stack, Text } from '@/design-system';
import { paths } from '@/navigation';

type ImportedDialogProps = {
  budget: ImportedBudget;
  isOpen: boolean;
  onClose: () => void;
};

export function ImportedDialog({
  budget,
  isOpen,
  onClose,
}: ImportedDialogProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { cameIn, stayedBehind } = useImportFacts(budget);
  return (
    <Dialog
      title={
        isReadOnly
          ? t('{{name}} is ready to look at', { name: budget.name })
          : t('{{name}} is imported', { name: budget.name })
      }
      size="medium"
      isOpen={isOpen}
      onOpenChange={onClose}
      actions={
        <Button variant="main" size="large" href={paths.budget()}>
          {t('Open budget')}
        </Button>
      }
    >
      {budget.hasReplaced && (
        <Text tone="mid">
          {t('It takes the place of the copy you opened before.')}
        </Text>
      )}
      <Stack gap={8}>
        <Heading level={3}>
          {isReadOnly ? t('In this file') : t('Came in')}
        </Heading>
        <Facts facts={cameIn} />
      </Stack>
      {stayedBehind.length > 0 && (
        <Stack gap={8}>
          <Heading level={3}>
            {isReadOnly ? t('Does not show here') : t('Did not come in')}
          </Heading>
          <Facts facts={stayedBehind} />
        </Stack>
      )}
    </Dialog>
  );
}
