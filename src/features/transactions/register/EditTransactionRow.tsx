import { type Ref, useEffect, useEffectEvent, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { OtherSideOption } from '../form/OtherSideOption';
import { useEditDraft } from '../form/useEditDraft';

import type { RegisterColumnId } from './registerColumns';
import { type EditRowHandle, TransactionEditRow } from './TransactionEditRow';

import type { Transaction } from '@/data';
import { Button } from '@/design-system';

type EditTransactionRowProps = {
  ref: Ref<EditRowHandle>;
  transaction: Transaction;
  startsIn: RegisterColumnId;
  onClose: () => void;
  /** Saves as soon as a category is picked, and then calls this. */
  onCategorized?: () => void;
};

/** A transaction of the register while it is changed in place. */
export function EditTransactionRow({
  ref,
  transaction,
  startsIn,
  onClose,
  onCategorized,
}: EditTransactionRowProps) {
  const { t } = useTranslation();
  const { form, dialog, otherSide, save, remove } = useEditDraft(transaction);

  const running = useRef<Promise<boolean>>(undefined);

  const saveAndClose = async () => {
    if (form.isChanged && !(form.validate() && (await save()))) return false;
    onClose();
    return true;
  };
  // Pressing another row asks for this twice: once by the row, once by the page.
  const finish = () => {
    running.current ??= saveAndClose().finally(() => {
      running.current = undefined;
    });
    return running.current;
  };
  const { categoryId } = form.draft;
  const isCategorized = categoryId !== null && transaction.category === null;
  const goOn = useEffectEvent(async () => {
    if (onCategorized && (await finish())) onCategorized();
  });
  useEffect(() => {
    if (isCategorized) void goOn();
  }, [isCategorized]);

  return (
    <>
      <TransactionEditRow
        ref={ref}
        label={t('Change this transaction')}
        form={form}
        startsIn={startsIn}
        isLocked={transaction.reconciled}
        options={<OtherSideOption {...otherSide} />}
        actions={
          <>
            <Button
              size="small"
              tone="danger"
              onPress={() =>
                void remove().then(isRemoved => isRemoved && onClose())
              }
            >
              {t('Delete')}
            </Button>
            <Button size="small" onPress={onClose}>
              {t('Cancel')}
            </Button>
            <Button size="small" variant="main" type="submit">
              {t('Save')}
            </Button>
          </>
        }
        onSubmit={() => void finish()}
        onCancel={onClose}
        onLeave={finish}
      />
      {dialog}
    </>
  );
}
