import type { Ref } from 'react';
import { useTranslation } from 'react-i18next';

import { newDraft } from '../form/transactionDraft';
import { useAddDraft } from '../form/useAddDraft';
import { useTransactionForm } from '../form/useTransactionForm';
import { useUsualAccount } from '../form/useUsualAccount';

import { type EditRowHandle, TransactionEditRow } from './TransactionEditRow';

import { useDates } from '@/data';
import { Button } from '@/design-system';

type AddTransactionRowProps = {
  ref: Ref<EditRowHandle>;
  accountId: string | null;
  onClose: () => void;
};

/** An empty row on top of the register. It stays for the next one after each addition. */
export function AddTransactionRow({
  ref,
  accountId,
  onClose,
}: AddTransactionRowProps) {
  const { t } = useTranslation();
  const { today } = useDates();
  const usualAccountId = useUsualAccount();
  const form = useTransactionForm(
    newDraft({ accountId: accountId ?? usualAccountId, date: today }),
    { runsRules: true },
  );
  const { dialog, add } = useAddDraft();

  const submit = async () => {
    if (!(await add(form))) return;
    const { accountId: sameAccountId, date } = form.draft;
    form.reset(newDraft({ accountId: sameAccountId, date }));
  };
  return (
    <>
      <TransactionEditRow
        ref={ref}
        key={form.version}
        label={t('Add transaction')}
        form={form}
        startsIn="payee"
        actions={
          <>
            <Button size="small" onPress={onClose}>
              {t('Cancel')}
            </Button>
            <Button size="small" variant="main" type="submit">
              {t('Add')}
            </Button>
          </>
        }
        onSubmit={() => void submit()}
        onCancel={onClose}
        onLeave={async () => {
          if (form.isChanged) return false;
          onClose();
          return true;
        }}
      />
      {dialog}
    </>
  );
}
