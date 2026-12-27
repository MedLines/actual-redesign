export type Category = {
  id: string;
  name: string;
  is_income: boolean;
  hidden: boolean;
  group_id: string;
};

export type CategoryGroup = {
  id: string;
  name: string;
  is_income: boolean;
  hidden: boolean;
  categories: Category[];
};

export type NewCategory = Pick<Category, 'name' | 'group_id'> &
  Partial<Pick<Category, 'is_income' | 'hidden'>>;

export type CategoryUpdate = Partial<
  Pick<Category, 'name' | 'group_id' | 'hidden'>
>;

export type NewCategoryGroup = Pick<CategoryGroup, 'name'> &
  Partial<Pick<CategoryGroup, 'is_income' | 'hidden'>>;

export type CategoryGroupUpdate = Partial<
  Pick<CategoryGroup, 'name' | 'hidden'>
>;
