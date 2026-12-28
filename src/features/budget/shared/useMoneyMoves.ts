import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { useWrite } from './useWrite';

import {
  type ExpenseCategoryMonth,
  TO_BUDGET,
  useBatch,
  useBudgetActions,
} from '@/data';
import { sendMoney, useFormat } from '@/design-system';

/** Where money comes from or goes to: a category, or `TO_BUDGET`. */
export type Place = { id: string; name: string };

/** Moves money that is already in the budget. Each move can be undone. */
export function useMoneyMoves(month: string) {
  const { t } = useTranslation();
  const { formatAmount } = useFormat();
  const actions = useBudgetActions();
  const { batchBudgetUpdates } = useBatch();
  const write = useWrite();
  const covering = useRef<ExpenseCategoryMonth>(undefined);

  /** Where an amount stands on the page. Only one that is in sight can be seen to move. */
  const send = (from: string, to: string, amount: number) =>
    sendMoney(`${month}/${from}`, `${month}/${to}`, formatAmount(amount));

  const movedText = (amount: number, to: Place) =>
    t('{{amount}} moved to {{name}}', {
      amount: formatAmount(amount),
      name: to.name,
    });

  return {
    assign: (to: Place, amount: number) =>
      write(
        () => {
          send(TO_BUDGET, to.id, amount);
          return actions.transferAvailable(month, amount, to.id);
        },
        movedText(amount, to),
      ),

    transfer: (from: Place, to: Place, amount: number) =>
      write(
        () => {
          send(from.id, to.id, amount);
          return actions.transferBudget(month, amount, from.id, to.id);
        },
        movedText(amount, to),
      ),

    cover: (category: Place, from: Place, amount: number) =>
      write(
        () => {
          send(from.id, category.id, amount);
          return actions.coverOverspending(month, category.id, from.id, amount);
        },
        t('{{amount}} moved from {{from}} to {{to}}', {
          amount: formatAmount(amount),
          from: from.name,
          to: category.name,
        }),
      ),

    /** Covers all of them with money that has no job yet. There has to be enough. */
    coverAll: async (overspent: readonly ExpenseCategoryMonth[]) => {
      const [first] = overspent;
      // A second quick press still has the amounts from before the first one.
      if (!first || covering.current === first) return;
      covering.current = first;
      await write(
        async () => {
          try {
            await batchBudgetUpdates(async () => {
              for (const { id, balance } of overspent) {
                const missing = 0 - balance;
                send(TO_BUDGET, id, missing);
                await actions.coverOverspending(month, id, TO_BUDGET, missing);
              }
            });
          } catch (error) {
            covering.current = undefined;
            throw error;
          }
        },
        overspent.length === 1
          ? t('{{name}} is covered with {{amount}}', {
              name: first.name,
              amount: formatAmount(0 - first.balance),
            })
          : t('{{count}} categories are covered', { count: overspent.length }),
      );
    },

    takeBack: (from: Place, amount: number) =>
      write(
        () => {
          send(from.id, TO_BUDGET, amount);
          return actions.coverOverbudgeted(month, from.id, amount);
        },
        t('{{amount}} taken back from {{name}}', {
          amount: formatAmount(amount),
          name: from.name,
        }),
      ),
  };
}
