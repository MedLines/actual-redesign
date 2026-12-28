import { BudgetSourceError } from '../BudgetSourceError';
import type { CategorySource } from '../source/categories';
import type { CategoryUpdate } from '../types';

import {
  createId,
  findById,
  moveBefore,
  removeById,
  requireFreeName,
  updateById,
} from './collections';
import type { BudgetDocument, BudgetTable, StoredCategory } from './document';
import type { DocumentStore } from './DocumentStore';
import { groupedCategories } from './lookups';
import { replaceInRules } from './replaceInRules';

/** A name is only taken by a category of the same group. */
function freeCategoryName(
  document: BudgetDocument,
  name: string,
  groupId: string,
  id?: string,
): string {
  const others = document.categories.filter(
    category => category.group_id === groupId && category.id !== id,
  );
  return requireFreeName(name, others, 'category');
}

function isUsed(document: BudgetDocument, id: string): boolean {
  const isBudgeted = (table: BudgetTable) =>
    Object.values(table).some(row => (row[id]?.amount ?? 0) !== 0);
  return (
    document.transactions.some(({ category }) => category === id) ||
    isBudgeted(document.envelopeBudgets) ||
    isBudgeted(document.trackingBudgets)
  );
}

/** Adds what was budgeted for a category to another one, or drops it. */
function moveBudgets(
  table: BudgetTable,
  id: string,
  targetId: string | undefined,
): BudgetTable {
  return Object.fromEntries(
    Object.entries(table).map(([month, row]) => {
      const { [id]: moved, ...rest } = row;
      if (!moved || !targetId) return [month, rest];
      const target = rest[targetId] ?? { amount: 0, carryover: false };
      const amount = target.amount + moved.amount;
      return [month, { ...rest, [targetId]: { ...target, amount } }];
    }),
  );
}

function deleteCategory(
  document: BudgetDocument,
  id: string,
  targetId?: string,
): BudgetDocument {
  const category = findById(document.categories, id);
  if (targetId) {
    const target = findById(document.categories, targetId);
    if (target.is_income !== category.is_income || targetId === id) {
      throw new BudgetSourceError(
        'invalid-value',
        'Income and expenses cannot take each other’s place',
      );
    }
  } else if (isUsed(document, id)) {
    throw new BudgetSourceError(
      'transfer-category-required',
      `${category.name} is in use`,
    );
  }
  const { [id]: _note, ...notes } = document.notes;
  return {
    ...document,
    notes,
    categories: removeById(document.categories, id),
    transactions: document.transactions.map(transaction =>
      transaction.category === id
        ? { ...transaction, category: targetId ?? null }
        : transaction,
    ),
    rules: replaceInRules(document.rules, {
      field: 'category',
      ids: new Set([id]),
      targetId: targetId ?? null,
    }),
    envelopeBudgets: moveBudgets(document.envelopeBudgets, id, targetId),
    trackingBudgets: moveBudgets(document.trackingBudgets, id, targetId),
  };
}

function updateCategory(
  document: BudgetDocument,
  id: string,
  fields: CategoryUpdate,
): BudgetDocument {
  const category = findById(document.categories, id);
  const groupId = fields.group_id ?? category.group_id;
  const group = findById(document.categoryGroups, groupId);
  if (group.is_income !== category.is_income) {
    throw new BudgetSourceError(
      'invalid-value',
      'Income and expenses have their own groups',
    );
  }
  const changesName =
    fields.name !== undefined || groupId !== category.group_id;
  const name = changesName
    ? freeCategoryName(document, fields.name ?? category.name, groupId, id)
    : category.name;
  return {
    ...document,
    categories: updateById(document.categories, id, { ...fields, name }),
  };
}

function deleteGroup(
  document: BudgetDocument,
  id: string,
  targetId?: string,
): BudgetDocument {
  const group = findById(document.categoryGroups, id);
  if (group.is_income) {
    throw new BudgetSourceError(
      'last-income-group',
      'A budget needs its income group',
    );
  }
  const emptied = document.categories
    .filter(({ group_id }) => group_id === id)
    .reduce(
      (next, category) => deleteCategory(next, category.id, targetId),
      document,
    );
  const { [id]: _note, ...notes } = emptied.notes;
  return {
    ...emptied,
    notes,
    categoryGroups: removeById(emptied.categoryGroups, id),
  };
}

export function createCategorySource(store: DocumentStore): CategorySource {
  return {
    async getCategoryGroups() {
      return groupedCategories(store.document);
    },

    async createCategoryGroup({ name, is_income = false, hidden = false }) {
      const id = createId();
      store.update(document => {
        const { categoryGroups } = document;
        const freeName = requireFreeName(
          name,
          categoryGroups,
          'category group',
        );
        return {
          ...document,
          categoryGroups: [
            ...categoryGroups,
            { id, name: freeName, is_income, hidden },
          ],
        };
      });
      return id;
    },

    async updateCategoryGroup(id, fields) {
      store.update(document => {
        const { categoryGroups } = document;
        const others = categoryGroups.filter(group => group.id !== id);
        const name =
          fields.name === undefined
            ? findById(categoryGroups, id).name
            : requireFreeName(fields.name, others, 'category group');
        return {
          ...document,
          categoryGroups: updateById(categoryGroups, id, { ...fields, name }),
        };
      });
    },

    async deleteCategoryGroup(id, transferCategoryId) {
      store.update(document => deleteGroup(document, id, transferCategoryId));
    },

    async moveCategoryGroup(id, targetId) {
      store.update(document => ({
        ...document,
        categoryGroups: moveBefore(document.categoryGroups, id, targetId),
      }));
    },

    async getCategories() {
      return groupedCategories(store.document).flatMap(
        ({ categories }) => categories,
      );
    },

    async createCategory({ name, group_id, hidden = false }) {
      const id = createId();
      store.update(document => {
        const group = findById(document.categoryGroups, group_id);
        const category: StoredCategory = {
          id,
          name: freeCategoryName(document, name, group_id),
          group_id,
          is_income: group.is_income,
          hidden,
          goal: null,
        };
        return { ...document, categories: [...document.categories, category] };
      });
      return id;
    },

    async updateCategory(id, fields) {
      store.update(document => updateCategory(document, id, fields));
    },

    async deleteCategory(id, transferCategoryId) {
      store.update(document =>
        deleteCategory(document, id, transferCategoryId),
      );
    },

    async mustTransferCategories(ids) {
      return ids.some(id => isUsed(store.document, id));
    },

    async sortCategories(groupId, direction) {
      store.update(document => {
        const others = document.categories.filter(
          category => category.group_id !== groupId,
        );
        const sorted = document.categories
          .filter(category => category.group_id === groupId)
          .toSorted((a, b) =>
            direction === 'asc'
              ? a.name.localeCompare(b.name)
              : b.name.localeCompare(a.name),
          );
        return { ...document, categories: [...others, ...sorted] };
      });
    },

    async moveCategory(id, groupId, targetId) {
      store.update(document => {
        const moved = updateCategory(document, id, { group_id: groupId });
        return {
          ...moved,
          categories: moveBefore(moved.categories, id, targetId),
        };
      });
    },
  };
}
