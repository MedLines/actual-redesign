import { useTranslation } from 'react-i18next';

import { OtherSideOption } from '../form/OtherSideOption';
import { useEditDraft } from '../form/useEditDraft';

import { TransactionFormDialog } from './TransactionFormDialog';

import type { Transaction } from '@/data';
import { Button } from '@/design-system';

type EditTransactionDialogProps = {
  transaction: Transaction;
  isOpen: boolean;
  onClose: () => void;
};

export function EditTransactionDialog({
  transaction,
  isOpen,
  onClose,
}: EditTransactionDialogProps) {
  const { t } = useTranslation();
  const { form, otherSide, dialog, isPending, save, remove } =
    useEditDraft(transaction);

  const submit = async () => {
    if (!form.isChanged || (form.validate() && (await save()))) onClose();
  };
  const deleteIt = async () => {
    if (await remove()) onClose();
  };
  return (
    <>
      <TransactionFormDialog
        title={t('Edit transaction')}
        form={form}
        submitLabel={t('Save')}
        isPending={isPending}
        isLocked={transaction.reconciled}
        headerActions={
          <Button
            size="small"
            tone="danger"
            isDisabled={isPending}
            onPress={() => void deleteIt()}
          >
            {t('Delete')}
          </Button>
        }
        options={<OtherSideOption {...otherSide} />}
        isOpen={isOpen}
        onSubmit={() => void submit()}
        onClose={onClose}
      />
      {dialog}
    </>
  );
}
