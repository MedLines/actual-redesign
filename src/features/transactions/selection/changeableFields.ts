/** What can be changed in several transactions at once. */
export const changeableFields = [
  'date',
  'account',
  'payee',
  'notes',
  'category',
  'amount',
] as const;

export type ChangeableField = (typeof changeableFields)[number];

/** The keys of Actual. */
export const fieldKeys: Record<ChangeableField, string> = {
  date: 'e',
  account: 'a',
  payee: 'p',
  notes: 'n',
  category: 'c',
  amount: 'm',
};
