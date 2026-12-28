import type { BudgetDocument } from '../../sample/document';

import type { Writes } from './writes';

/** The line that goes in the note names its amount in this currency. */
function currencyOf({ preferences }: BudgetDocument): string {
  return preferences.defaultCurrencyCode ?? '';
}

export const budgetWrites = {
  setBudgetAmount: {
    run: async ({ send }, month, category, amount) => {
      await send('budget/budget-amount', { month, category, amount });
    },
  },
  setBudgetCarryover: {
    run: async ({ send }, startMonth, category, flag) => {
      await send('budget/set-carryover', { startMonth, category, flag });
    },
  },
  holdBudgetForNextMonth: {
    run: async ({ send, after }, month, amount) => {
      if (amount >= 0) {
        return send('budget/hold-for-next-month', { month, amount });
      }
      // Actual only holds less while money is left, so this starts over.
      const held = after.heldForNextMonth[month] ?? 0;
      await send('budget/reset-hold', { month });
      if (held > 0) {
        await send('budget/hold-for-next-month', { month, amount: held });
      }
    },
  },
  resetBudgetHold: {
    run: async ({ send, before, after }, month) => {
      if (before.heldForNextMonth[month]) {
        await send('budget/reset-hold', { month });
      }
      if (before.envelopeBudgets !== after.envelopeBudgets) {
        await send('budget/reset-income-carryover', { month });
      }
    },
  },
  applyBudgetAction: {
    // Actual has an action for each, but it would make a step to undo for every
    // category, and it does not wait for the averages of a whole month.
    run: async ({ fillAmounts }) => fillAmounts(),
  },
  coverOverspending: {
    run: async ({ send, before }, month, to, from, amount) => {
      const currencyCode = currencyOf(before);
      const move = { month, to, from, currencyCode };
      await send(
        'budget/cover-overspending',
        amount === undefined ? move : { ...move, amount },
      );
    },
  },
  coverOverbudgeted: {
    run: async ({ send, before }, month, category, amount) => {
      const move = { month, category, currencyCode: currencyOf(before) };
      await send(
        'budget/cover-overbudgeted',
        amount === undefined ? move : { ...move, amount },
      );
    },
  },
  transferAvailable: {
    run: async ({ send }, month, amount, category) => {
      await send('budget/transfer-available', { month, amount, category });
    },
  },
  transferBudget: {
    run: async ({ send, before }, month, amount, from, to) => {
      const currencyCode = currencyOf(before);
      await send('budget/transfer-category', {
        ...{ month, amount, from, to, currencyCode },
      });
    },
  },
} satisfies Writes;
