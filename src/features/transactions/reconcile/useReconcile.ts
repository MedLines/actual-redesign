import { useTranslation } from 'react-i18next';

import {
  useAccountActions,
  useAccountBalances,
  useDates,
  useIsReadOnly,
  usePending,
  useTransactionActions,
  useUndo,
} from '@/data';
import { toast } from '@/design-system';
import { useUndoToast } from '@/features/shared';
import { useAddressValues } from '@/navigation';

const addressNames = ['reconcile'] as const;

/**
 * Comparing an account with its bank. It is on while the balance of the bank is
 * in the address, so it survives a reload.
 */
export function useReconcile(accountId: string) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const [{ reconcile: text }, setAddress] = useAddressValues(addressNames);
  const setText = (value: string | null) => setAddress({ reconcile: value });
  const { data: balances } = useAccountBalances();
  const { today } = useDates();
  const { reconcileAccount } = useAccountActions();
  const { addTransactions } = useTransactionActions();
  const showUndoToast = useUndoToast();
  const { undo } = useUndo();

  const statement = text === null ? null : Number.parseInt(text, 10);
  const isOn = !isReadOnly && statement !== null && !Number.isNaN(statement);
  const bankBalance = isOn ? statement : 0;
  const cleared = balances?.get(accountId)?.cleared ?? 0;
  const difference = bankBalance - cleared;

  const lock = usePending(async () => {
    await reconcileAccount(accountId, bankBalance);
    setText(null);
    toast({
      text: t('The cleared transactions are locked'),
      action: {
        label: t('Undo'),
        onPress: () => {
          void undo();
          setText(String(bankBalance));
        },
      },
    });
  });
  const addDifference = usePending(async () => {
    await addTransactions(
      accountId,
      [
        {
          date: today,
          amount: difference,
          cleared: true,
          notes: t('Reconciliation balance adjustment'),
        },
      ],
      { runRules: false },
    );
    showUndoToast(t('The difference is added'));
  });
  return {
    isOn,
    bankBalance,
    cleared,
    difference,
    start: (balance: number) => setText(String(balance)),
    stop: () => setText(null),
    lock,
    addDifference,
  };
}

export type Reconcile = ReturnType<typeof useReconcile>;
