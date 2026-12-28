import { BudgetSourceError } from '../../BudgetSourceError';
import type { BudgetMonthSource } from '../../source/budget';
import { type BudgetDocument, documentKinds } from '../document';
import type { DocumentStore } from '../DocumentStore';

import {
  applyBudgetAction,
  budgetSuggestions,
  setCarryover,
  setCategoryBudget,
} from './actions';
import { budgetTableOf } from './activity';
import {
  coverOverbudgeted,
  coverOverspending,
  transferAvailable,
  transferBudget,
} from './movements';
import {
  readBudgetMonth,
  readBudgetMonths,
  readEnvelopeSheet,
} from './readMonth';

function hold(
  document: BudgetDocument,
  month: string,
  amount: number,
): BudgetDocument {
  return {
    ...document,
    heldForNextMonth: { ...document.heldForNextMonth, [month]: amount },
  };
}

export function createBudgetMonthSource(
  store: DocumentStore,
): BudgetMonthSource {
  return {
    async getBudgetMonths() {
      return readBudgetMonths(store.document, store.today);
    },

    async getBudgetMonth(month) {
      return readBudgetMonth(store.document, month, store.today);
    },

    async setBudgetAmount(month, categoryId, amount) {
      if (!Number.isSafeInteger(amount)) {
        throw new BudgetSourceError('invalid-value', 'Amounts are whole cents');
      }
      store.update(document =>
        setCategoryBudget(document, month, categoryId, { amount }),
      );
    },

    async setBudgetCarryover(month, categoryId, flag) {
      store.update(document => {
        const months = readBudgetMonths(document, store.today).filter(
          candidate => candidate >= month,
        );
        return setCarryover(document, months, categoryId, flag);
      });
    },

    async holdBudgetForNextMonth(month, amount) {
      const { toBudget } = readEnvelopeSheet(
        store.document,
        month,
        store.today,
      );
      const alreadyHeld = store.document.heldForNextMonth[month] ?? 0;
      const holdsLess = amount < 0 && alreadyHeld > 0;
      if (toBudget <= 0 && !holdsLess) return false;
      const added = holdsLess
        ? Math.max(amount, -alreadyHeld)
        : Math.min(Math.max(amount, 0), toBudget);
      store.update(document => hold(document, month, alreadyHeld + added));
      return true;
    },

    async resetBudgetHold(month) {
      store.update(document => {
        const row = budgetTableOf(document)[month] ?? {};
        const released = document.heldForNextMonth[month]
          ? hold(document, month, 0)
          : document;
        // Income that holds itself would be held again right away.
        return document.categories
          .filter(({ id, is_income }) => is_income && row[id]?.carryover)
          .reduce(
            (next, { id }) => setCarryover(next, [month], id, false),
            released,
          );
      });
    },

    async resetBudgetCache() {
      store.notify(documentKinds);
    },

    async getBudgetSuggestions(month, categoryId) {
      return budgetSuggestions(store.document, month, categoryId, store.today);
    },

    async applyBudgetAction(month, action, categoryIds) {
      store.update(document =>
        applyBudgetAction(document, month, action, store.today, categoryIds),
      );
    },

    async coverOverspending(month, categoryId, from, amount) {
      store.update(document =>
        coverOverspending(
          document,
          { month, to: categoryId, from },
          store.today,
          amount,
        ),
      );
    },

    async coverOverbudgeted(month, from, amount) {
      store.update(document =>
        coverOverbudgeted(document, { month, from }, store.today, amount),
      );
    },

    async transferAvailable(month, amount, categoryId) {
      store.update(document =>
        transferAvailable(
          document,
          { month, amount, to: categoryId },
          store.today,
        ),
      );
    },

    async transferBudget(month, amount, from, to) {
      store.update(document =>
        transferBudget(document, { month, amount, from, to }, store.today),
      );
    },
  };
}
