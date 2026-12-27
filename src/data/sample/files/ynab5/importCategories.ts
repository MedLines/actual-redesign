import type { BudgetDraft } from '../BudgetDraft';

import type { Ynab5Budget, Ynab5CategoryGroup } from './types';

type GroupKind = 'expenses' | 'income' | 'internal' | 'credit-cards' | 'hidden';

const specialGroups: Record<string, GroupKind> = {
  'internal master category': 'internal',
  'credit card payments': 'credit-cards',
  'hidden categories': 'hidden',
  income: 'income',
};

/** The internal categories that money to budget comes in through. */
const incomeCategories = ['to be budgeted', 'inflow: ready to assign'];

const groupKind = ({ name }: Ynab5CategoryGroup): GroupKind =>
  specialGroups[name.toLowerCase()] ?? 'expenses';

const shownName = (name: string, hidden: boolean): string =>
  hidden ? `${name} (hidden)` : name;

/** Follows importCategories in Actual's packages/loot-core/src/server/importers/ynab5.ts. */
export function importCategories(
  draft: BudgetDraft,
  { category_groups, categories }: Ynab5Budget,
): void {
  for (const group of category_groups) {
    const all = categories.filter(
      ({ category_group_id }) => category_group_id === group.id,
    );
    if (group.deleted) {
      draft.leaveOut('categoryGroups', 'deleted');
      draft.leaveOut('categories', 'deleted', all.length);
      continue;
    }
    const live = all.filter(({ deleted }) => !deleted);
    draft.leaveOut('categories', 'deleted', all.length - live.length);

    const kind = groupKind(group);
    switch (kind) {
      case 'income':
      case 'internal':
        for (const { id, name } of live) {
          if (
            kind === 'income' ||
            incomeCategories.includes(name.toLowerCase())
          ) {
            draft.ids.set(id, draft.incomeCategoryId);
          } else draft.leaveOut('categories', 'built-in');
        }
        break;
      case 'credit-cards':
        draft.leaveOut('categories', 'built-in', live.length);
        break;
      case 'hidden':
        draft.leaveOut('categories', 'hidden', live.length);
        break;
      case 'expenses': {
        const { hidden, note } = group;
        const name = shownName(group.name, hidden);
        const groupId = draft.addCategoryGroup(group.id, {
          name,
          hidden,
          note,
        });
        for (const category of live) {
          draft.addCategory(category.id, groupId, {
            name: shownName(category.name, category.hidden),
            hidden: category.hidden,
            note: category.note,
          });
          if (category.goal_type) draft.leaveOut('goals', 'not-supported');
        }
      }
    }
  }
}
