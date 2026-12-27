/**
 * A Markdown note. The id is the id of what it is about: a category, a category
 * group, `account-<id>`, or `budget-<month>` for a month.
 */
export type Note = {
  id: string;
  note: string;
};
