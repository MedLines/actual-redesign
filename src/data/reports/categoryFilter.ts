import type { ConditionSubject } from '../conditions/context';
import { matchesConditions } from '../conditions/matchesConditions';
import type { Category } from '../types';

import type { ReportData, ReportFilter } from './reportData';

function onlyCategory(category: string | null): ConditionSubject {
  return {
    account: '',
    date: '',
    amount: 0,
    payee: null,
    category,
    notes: null,
    cleared: false,
    reconciled: false,
    imported_payee: null,
    transfer_id: null,
    is_parent: false,
  };
}

/**
 * A budget belongs to a category and not to an account or a payee, so only the
 * conditions on the category and its group count.
 */
export function allowsCategory(
  category: string | null,
  { conditions = [], conditionsOp = 'and' }: ReportFilter,
  { context }: ReportData,
): boolean {
  const onCategories = conditions.filter(
    ({ field }) => field === 'category' || field === 'category_group',
  );
  return matchesConditions(
    onlyCategory(category),
    { conditions: onCategories, conditionsOp },
    context,
  );
}

type CategoriesOptions = {
  kind: 'expense' | 'income' | 'all';
  includeHidden: boolean;
};

/** In the order of the budget. */
export function categoriesForReport(
  { categoryGroups }: Pick<ReportData, 'categoryGroups'>,
  { kind, includeHidden }: CategoriesOptions,
): Category[] {
  return categoryGroups
    .filter(group => includeHidden || !group.hidden)
    .filter(group => kind === 'all' || group.is_income === (kind === 'income'))
    .flatMap(group => group.categories)
    .filter(category => includeHidden || !category.hidden);
}
