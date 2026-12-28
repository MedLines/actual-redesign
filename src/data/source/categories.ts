import type {
  Category,
  CategoryGroup,
  CategoryGroupUpdate,
  CategoryUpdate,
  NewCategory,
  NewCategoryGroup,
} from '../types';

/**
 * Names are unique, whatever their case: a category within its group, a group
 * within the budget. Otherwise the write is refused with `duplicate-name`.
 */
export interface CategorySource {
  getCategoryGroups(): Promise<CategoryGroup[]>;
  createCategoryGroup(group: NewCategoryGroup): Promise<string>;
  updateCategoryGroup(id: string, fields: CategoryGroupUpdate): Promise<void>;
  deleteCategoryGroup(id: string, transferCategoryId?: string): Promise<void>;

  getCategories(): Promise<Category[]>;
  createCategory(category: NewCategory): Promise<string>;
  updateCategory(id: string, fields: CategoryUpdate): Promise<void>;
  /** Moves transactions and budgeted amounts to `transferCategoryId`. */
  deleteCategory(id: string, transferCategoryId?: string): Promise<void>;

  // Not in @actual-app/api yet

  /** Whether deleting these has to ask where their money and history go. */
  mustTransferCategories(ids: string[]): Promise<boolean>;
  /** Puts the category before `targetId`, or last when that is `null`. */
  moveCategory(
    id: string,
    groupId: string,
    targetId: string | null,
  ): Promise<void>;
  /** Puts the categories of a group in the order of their names. */
  sortCategories(groupId: string, direction: 'asc' | 'desc'): Promise<void>;
  moveCategoryGroup(id: string, targetId: string | null): Promise<void>;
}
