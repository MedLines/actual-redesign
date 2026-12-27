import { useTranslation } from 'react-i18next';

import type { Account } from '@/data';
import { useAccountActions } from '@/data';
import { type DropPlace, toast } from '@/design-system';
import { useUndoToast } from '@/features/shared';

/** Puts an account before or after another one, in the group of that one. */
export function useMoveAccount(accounts: readonly Account[]) {
  const { t } = useTranslation();
  const { moveAccount } = useAccountActions();
  const undoToast = useUndoToast();

  return async (id: string, targetId: string, place: DropPlace) => {
    const moved = accounts.find(account => account.id === id);
    const target = accounts.find(account => account.id === targetId);
    if (!moved || !target || id === targetId) return;
    if (moved.offbudget !== target.offbudget) {
      toast({ text: t('On and off budget accounts stay apart') });
      return;
    }
    const others = accounts.filter(account => account.id !== id);
    const next = others[others.indexOf(target) + 1];
    await moveAccount(
      id,
      place === 'before' ? targetId : (next?.id ?? null),
      target.account_group_id,
    );
    undoToast(t('{{name}} moved', { name: moved.name }));
  };
}
