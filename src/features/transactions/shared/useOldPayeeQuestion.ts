import { type ReactNode, useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { useQuestion } from './useQuestion';
import { useTransactionNames } from './useTransactionNames';

import { usePayeeActions, usePayeeUsage } from '@/data';

/**
 * A payee whose only transaction gets another one is most often the bank's
 * spelling of the new payee. Offers to merge the two and to remember it.
 */
export function useOldPayeeQuestion(): [
  dialog: ReactNode,
  /** Gives what to do about the old payee once the change is saved. */
  askAboutOldPayee: (
    oldId: string | null,
    newId: string | null,
  ) => Promise<() => Promise<void>>,
] {
  const { t } = useTranslation();
  const [dialog, ask] = useQuestion();
  const { payeeOf } = useTransactionNames();
  const { data: usage } = usePayeeUsage();
  const { mergePayees, learnPayeeNames } = usePayeeActions();

  const askAboutOldPayee = useCallback(
    async (oldId: string | null, newId: string | null) => {
      const keepBoth = async () => undefined;
      const oldPayee = payeeOf(oldId);
      const newPayee = payeeOf(newId);
      if (!oldPayee || !newPayee || oldPayee.id === newPayee.id) {
        return keepBoth;
      }
      const isTransfer = oldPayee.transfer_acct || newPayee.transfer_acct;
      const count = usage?.get(oldPayee.id)?.transactionCount ?? 0;
      if (isTransfer || count !== 1) return keepBoth;

      const names = { oldName: oldPayee.name, newName: newPayee.name };
      const answer = await ask({
        title: t('Merge {{oldName}} with {{newName}}?', names),
        text: t(
          'No other transaction has {{oldName}}. Its rules move to {{newName}}, and the next time your bank writes {{oldName}} it becomes {{newName}}.',
          names,
        ),
        yes: t('Merge'),
        no: t('Keep both'),
      });
      if (answer !== 'yes') return keepBoth;
      return async () => {
        await mergePayees(newPayee.id, [oldPayee.id]);
        await learnPayeeNames([oldPayee.name], newPayee.id);
      };
    },
    [t, ask, payeeOf, usage, mergePayees, learnPayeeNames],
  );
  return [dialog, askAboutOldPayee];
}
