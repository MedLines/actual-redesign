import type { BudgetDocument } from '../../sample/document';

import type { Writes } from './writes';

function find<Item extends { id: string }>(items: readonly Item[], id: string) {
  const item = items.find(candidate => candidate.id === id);
  if (!item) throw new Error(`Nothing has the id ${id}`);
  return item;
}

function groupIn(document: BudgetDocument, id: string) {
  const { name, is_income, hidden } = find(document.categoryGroups, id);
  return { id, name, is_income, hidden };
}

export const categoryWrites = {
  createCategoryGroup: {
    waits: true,
    run: ({ send }, { name, is_income = false, hidden = false }) =>
      send('category-group-create', { name, hidden, isIncome: is_income }),
  },
  updateCategoryGroup: {
    run: async ({ send, after }, id) => {
      await send('category-group-update', groupIn(after, id));
    },
  },
  deleteCategoryGroup: {
    rereads: true,
    run: async ({ send }, id, transferId) => {
      await send('category-group-delete', { id, transferId });
    },
  },
  moveCategoryGroup: {
    run: async ({ send }, id, targetId) => {
      await send('category-group-move', { id, targetId });
    },
  },
  createCategory: {
    waits: true,
    run: ({ send, before }, { name, group_id, hidden = false }) => {
      const { is_income } = groupIn(before, group_id);
      return send('category-create', {
        ...{ name, hidden },
        groupId: group_id,
        isIncome: is_income,
      });
    },
  },
  updateCategory: {
    run: async ({ send, after }, id) => {
      const { name, hidden, group_id } = find(after.categories, id);
      await send('category-update', { id, name, hidden, group: group_id });
    },
  },
  deleteCategory: {
    rereads: true,
    run: async ({ send }, id, transferId) => {
      await send('category-delete', { id, transferId });
    },
  },
  sortCategories: {
    run: async ({ send }, groupId, direction) => {
      await send('categories-sort', { groupId, direction });
    },
  },
  moveCategory: {
    run: async ({ send }, id, groupId, targetId) => {
      await send('category-move', { id, groupId, targetId });
    },
  },
} satisfies Writes;
