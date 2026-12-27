import { useTranslation } from 'react-i18next';

import type { useRegisterColumns } from '../register/useRegisterColumns';

import { Button, ColumnPicker, Dialog } from '@/design-system';
import { useDialog } from '@/navigation';

type ColumnsDialogProps = {
  columns: ReturnType<typeof useRegisterColumns>;
};

/** Which columns the list shows, and in which order. */
export function ColumnsDialog({ columns }: ColumnsDialogProps) {
  const { t } = useTranslation();
  const { isOpen, close } = useDialog('columns');
  return (
    <Dialog
      title={t('Columns')}
      size="small"
      isOpen={isOpen}
      onOpenChange={close}
      actions={
        <>
          <Button size="large" onPress={() => void columns.useInEveryList()}>
            {t('Use in every list')}
          </Button>
          <Button size="large" onPress={() => void columns.reset()}>
            {t('Reset')}
          </Button>
        </>
      }
    >
      <ColumnPicker
        columns={columns.choices}
        onChange={choices => void columns.choose(choices)}
      />
    </Dialog>
  );
}
