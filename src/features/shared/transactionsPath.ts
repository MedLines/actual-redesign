import type { FilterConditions } from '@/data';
import { paths } from '@/navigation';

/** The names under which a list of transactions keeps its choices in the address. */
export const listAddress = {
  filters: 'filters',
  start: 'start',
  end: 'end',
  search: 'search',
  sort: 'sort',
  only: 'only',
  saved: 'saved',
} as const;

const pageOfScope = {
  all: paths.allTransactions(),
  'on-budget': paths.account('onbudget'),
  'off-budget': paths.account('offbudget'),
} as const;

type FilteredList = Partial<FilterConditions> & {
  scope?: keyof typeof pageOfScope;
  /** One account, in the place of a scope. */
  accountId?: string;
  /** Days, both included. They count on top of the conditions. */
  start?: string;
  end?: string;
};

export function writeFilters({
  conditions,
  conditionsOp,
}: FilterConditions): string | null {
  return conditions.length === 0
    ? null
    : JSON.stringify({ conditions, conditionsOp });
}

/** The address of a list of transactions that is already filtered. */
export function transactionsPath({
  scope = 'all',
  accountId,
  conditions = [],
  conditionsOp = 'and',
  start,
  end,
}: FilteredList): string {
  const page = accountId ? paths.account(accountId) : pageOfScope[scope];
  const params = new URLSearchParams();
  const filters = writeFilters({ conditions, conditionsOp });
  if (filters) params.set(listAddress.filters, filters);
  if (start) params.set(listAddress.start, start);
  if (end) params.set(listAddress.end, end);
  return params.size > 0 ? `${page}?${params}` : page;
}
