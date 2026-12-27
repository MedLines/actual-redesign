import type { BudgetType, SyncedPreferences } from '../types';

import { createId } from './collections';
import { type BudgetDocument, emptyDocument } from './document';
import { defaultDashboard } from './reports/defaultDashboard';

/** The categories Actual starts a budget with. */
const starterGroups = [
  {
    name: 'Usual Expenses',
    is_income: false,
    categories: ['Food', 'General', 'Bills', 'Bills (Flexible)'],
  },
  {
    name: 'Investments and Savings',
    is_income: false,
    categories: ['Savings'],
  },
  {
    name: 'Income',
    is_income: true,
    categories: ['Income', 'Starting Balances'],
  },
];

type NewBudgetOptions = {
  today: string;
  budgetType?: BudgetType;
  preferences?: SyncedPreferences;
};

export function newBudget({
  today,
  budgetType = 'envelope',
  preferences = {},
}: NewBudgetOptions): BudgetDocument {
  const groups = starterGroups.map(group => ({ ...group, id: createId() }));
  const page = { id: createId(), name: 'Main' };
  return {
    ...emptyDocument,
    categoryGroups: groups.map(({ id, name, is_income }) => ({
      id,
      name,
      is_income,
      hidden: false,
    })),
    categories: groups.flatMap(({ id: group_id, is_income, categories }) =>
      categories.map(name => ({
        id: createId(),
        name,
        group_id,
        is_income,
        hidden: false,
        goal: null,
      })),
    ),
    dashboardPages: [page],
    dashboardWidgets: defaultDashboard(page.id, today).map(widget => ({
      ...widget,
      id: createId(),
    })),
    preferences: { ...preferences, budgetType },
  };
}
