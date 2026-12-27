import { type ReactNode, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useQuestion } from './useQuestion';

import { type Transaction, useTransactions } from '@/data';

type Change = 'change' | 'delete' | 'unlock';

/** Whether a change may go on, after asking when that is needed. */
export type MayChange = (
  transactions: readonly Transaction[],
  change: Change,
) => Promise<boolean>;

/** Asks before a change that a reconciled transaction would not survive in balance. */
export function useReconciledQuestion(): [
  dialog: ReactNode,
  mayChange: MayChange,
] {
  const { t } = useTranslation();
  const [dialog, ask] = useQuestion();
  const { data } = useTransactions();
  const lockedIds = useMemo(
    () =>
      new Set(
        data?.transactions
          .flatMap(row => [row, ...row.subtransactions])
          .filter(({ reconciled }) => reconciled)
          .map(({ id }) => id),
      ),
    [data],
  );

  const mayChange = useCallback<MayChange>(
    async (transactions, change) => {
      const locked = transactions.filter(({ reconciled }) => reconciled);
      const hasLockedOtherSide = transactions
        .flatMap(row => [row, ...row.subtransactions])
        .some(({ transfer_id: otherId }) => lockedIds.has(otherId ?? ''));
      if (locked.length === 0 && !hasLockedOtherSide) return true;

      if (change === 'unlock') {
        const answer = await ask({
          title: t('Unlock this transaction?'),
          text: t('You will not be warned about changes to it any more.'),
          yes: t('Unlock'),
        });
        return answer === 'yes';
      }
      if (locked.length === 0) {
        const answer = await ask({
          title:
            change === 'delete'
              ? t('Delete this transfer?')
              : t('Change this transfer?'),
          text: t(
            'Its other side is reconciled. This may put that account out of balance.',
          ),
          yes: change === 'delete' ? t('Delete') : t('Change'),
        });
        return answer === 'yes';
      }
      const count = locked.length;
      const answer = await ask({
        title:
          change === 'delete'
            ? t('Delete {{count}} reconciled transactions?', {
                count,
                defaultValue_one: 'Delete a reconciled transaction?',
              })
            : t('Change {{count}} reconciled transactions?', {
                count,
                defaultValue_one: 'Change a reconciled transaction?',
              }),
        text: t('This may put your reconciliation out of balance.'),
        yes: change === 'delete' ? t('Delete') : t('Change'),
      });
      return answer === 'yes';
    },
    [t, ask, lockedIds],
  );
  return [dialog, mayChange];
}
