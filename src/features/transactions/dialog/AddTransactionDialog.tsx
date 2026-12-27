import { useTranslation } from 'react-i18next';

import { newDraft } from '../form/transactionDraft';
import { useAddDraft } from '../form/useAddDraft';
import { useTransactionForm } from '../form/useTransactionForm';
import { useUsualAccount } from '../form/useUsualAccount';

import type { TransactionDefaults } from './transactionDialogItem';
import { TransactionFormDialog } from './TransactionFormDialog';

import { useDates } from '@/data';

type AddTransactionDialogProps = {
  defaults: TransactionDefaults;
  isOpen: boolean;
  onClose: () => void;
};

export function AddTransactionDialog({
  defaults,
  isOpen,
  onClose,
}: AddTransactionDialogProps) {
  const { t } = useTranslation();
  const { today } = useDates();
  const usualAccountId = useUsualAccount();
  const form = useTransactionForm(
    newDraft({
      accountId: defaults.accountId ?? usualAccountId,
      date: defaults.date ?? today,
      categoryId: defaults.categoryId ?? null,
    }),
    { runsRules: true },
  );
  const { dialog, isPending, add } = useAddDraft();

  const submit = async () => {
    if (await add(form)) onClose();
  };
  return (
    <>
      <TransactionFormDialog
        title={t('Add transaction')}
        form={form}
        submitLabel={t('Add transaction')}
        isPending={isPending}
        isOpen={isOpen}
        onSubmit={() => void submit()}
        onClose={onClose}
      />
      {dialog}
    </>
  );
}
