import { useTranslation } from 'react-i18next';

import { useCurrentBudget, useIsFromActual } from '@/data';
import { Button, Dialog, StepList, Text } from '@/design-system';
import { useExportBudget } from '@/features/shared';
import { useDialog } from '@/navigation';

/** Takes a budget with its changes back to Actual. */
export function ExportDialog() {
  const { t } = useTranslation();
  const { isOpen, close } = useDialog('export-budget');
  const isFromActual = useIsFromActual();
  const { data: budget } = useCurrentBudget();
  const { exportBudget, isPending } = useExportBudget();
  const steps = [
    t('Export the budget. It is saved as a zip with your downloads'),
    t('In Actual, go to your list of budgets and press Import file'),
    t('Choose Actual, then the zip'),
  ];
  return (
    <Dialog
      title={t('Export {{name}} to Actual', { name: budget?.name })}
      size="medium"
      isOpen={isOpen && isFromActual}
      onOpenChange={close}
      actions={
        <>
          <Button size="large" onPress={close}>
            {t('Cancel')}
          </Button>
          <Button
            variant="main"
            size="large"
            isDisabled={isPending}
            onPress={async () => {
              if (await exportBudget()) close();
            }}
          >
            {isPending ? t('Exporting…') : t('Export data')}
          </Button>
        </>
      }
    >
      <StepList steps={steps.map(step => ({ id: step, content: step }))} />
      <Text as="p" tone="mid">
        {t(
          'Actual opens it as a new budget next to the one you have. Check that one before you delete anything.',
        )}
      </Text>
    </Dialog>
  );
}
