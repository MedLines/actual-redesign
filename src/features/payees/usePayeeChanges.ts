import { useTranslation } from 'react-i18next';

import { useMergePayees } from './useMergePayees';
import type { PayeeWithTotals } from './usePayeeTotals';

import { useBatch, usePayeeActions } from '@/data';
import { keepFocus, useUndoToast } from '@/features/shared';

/** What you can do with one payee or several. Each change can be undone. */
export function usePayeeChanges(allPayees: readonly PayeeWithTotals[]) {
  const { t } = useTranslation();
  const { updatePayee, deletePayee } = usePayeeActions();
  const { batchBudgetUpdates } = useBatch();
  const mergePayees = useMergePayees();
  const showUndoToast = useUndoToast();

  const forEach = (
    payees: readonly PayeeWithTotals[],
    change: (payee: PayeeWithTotals) => Promise<void>,
  ) =>
    batchBudgetUpdates(async () => {
      for (const payee of payees) await change(payee);
    });

  return {
    /** Resolves to the payee that has the name now: another one after a merge. */
    rename: async (payee: PayeeWithTotals, name: string): Promise<string> => {
      const existing = allPayees.find(
        other =>
          other.id !== payee.id &&
          other.name.toLowerCase() === name.toLowerCase(),
      );
      if (existing) {
        await mergePayees(existing, [payee], false);
        showUndoToast(
          t('{{name}} is now part of {{target}}', {
            name: payee.name,
            target: existing.name,
          }),
        );
        return existing.id;
      }
      await updatePayee(payee.id, { name });
      showUndoToast(t('Renamed to {{name}}', { name }));
      return payee.id;
    },
    setFavorite: async (
      payees: readonly PayeeWithTotals[],
      favorite: boolean,
    ) => {
      await forEach(payees, ({ id }) => updatePayee(id, { favorite }));
      showUndoToast(
        favorite
          ? t('{{count}} favorites added', {
              count: payees.length,
              defaultValue_one: '{{count}} favorite added',
            })
          : t('{{count}} favorites removed', {
              count: payees.length,
              defaultValue_one: '{{count}} favorite removed',
            }),
      );
    },
    setLearning: async (
      payees: readonly PayeeWithTotals[],
      learn_categories: boolean,
    ) => {
      await forEach(payees, ({ id }) => updatePayee(id, { learn_categories }));
      showUndoToast(
        learn_categories
          ? t('Categories are remembered for {{count}} payees', {
              count: payees.length,
              defaultValue_one: 'Categories are remembered for {{count}} payee',
            })
          : t('Categories are not remembered for {{count}} payees', {
              count: payees.length,
              defaultValue_one:
                'Categories are not remembered for {{count}} payee',
            }),
      );
    },
    remove: async (payees: readonly PayeeWithTotals[]) => {
      await keepFocus(() => forEach(payees, ({ id }) => deletePayee(id)));
      showUndoToast(
        t('{{count}} payees are deleted', {
          count: payees.length,
          defaultValue_one: '{{count}} payee is deleted',
        }),
      );
    },
  };
}

export type PayeeChanges = ReturnType<typeof usePayeeChanges>;
