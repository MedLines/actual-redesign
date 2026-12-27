import { useMemo } from 'react';

import type {
  FilterConditions,
  TransactionFilter,
  TransactionSort,
} from '@/data';
import { listAddress, writeFilters } from '@/features/shared';
import { useAddressValues } from '@/navigation';

const noFilters: FilterConditions = { conditions: [], conditionsOp: 'and' };

function readFilters(text: string | null): FilterConditions {
  if (text === null) return noFilters;
  try {
    // Written by `writeFilters`. A link that was cut off shows everything.
    const { conditions, conditionsOp } = JSON.parse(
      text,
    ) as Partial<FilterConditions>;
    return Array.isArray(conditions)
      ? { conditions, conditionsOp: conditionsOp === 'or' ? 'or' : 'and' }
      : noFilters;
  } catch {
    return noFilters;
  }
}

const sortFields = [
  'date',
  'payee',
  'account',
  'category',
  'amount',
  'notes',
  'cleared',
] as const satisfies readonly TransactionSort['field'][];

function readSort(text: string | null): TransactionSort | undefined {
  const [name, direction] = text?.split('.') ?? [];
  const field = sortFields.find(known => known === name);
  return (
    field && {
      field,
      direction: direction === 'up' ? 'ascending' : 'descending',
    }
  );
}

const writeSort = (sort: TransactionSort | undefined) =>
  sort
    ? `${sort.field}.${sort.direction === 'ascending' ? 'up' : 'down'}`
    : null;

const names = Object.values(listAddress);

/** What a list of transactions is narrowed down to, kept in the address. */
export function useListState() {
  const [values, setValues] = useAddressValues(names);
  const { search, start, end, only } = values;
  const filters = useMemo(() => readFilters(values.filters), [values.filters]);
  const sort = useMemo(() => readSort(values.sort), [values.sort]);
  const onlyIds = useMemo(
    () => (only === null ? null : new Set(only.split(','))),
    [only],
  );

  return {
    search: search ?? '',
    setSearch: (text: string) => setValues({ search: text }),
    filters,
    setFilters: (next: FilterConditions) =>
      setValues({ filters: writeFilters(next) }),
    /** Puts a saved filter on. */
    applySaved: ({ id, ...next }: TransactionFilter) =>
      setValues({ filters: writeFilters(next), saved: id }),
    savedId: values.saved,
    setSavedId: (saved: string | null) => setValues({ saved }),
    /** Days that were given in the link to this page. */
    period: start || end ? { start, end } : null,
    clearPeriod: () => setValues({ start: null, end: null }),
    sort,
    setSort: (next: TransactionSort | undefined) =>
      setValues({ sort: writeSort(next) }),
    /** The picked ones, when nothing else should show. */
    onlyIds,
    showOnly: (ids: readonly string[]) =>
      setValues(
        {
          only: ids.join(','),
          filters: null,
          search: null,
          start: null,
          end: null,
        },
        { isStep: true },
      ),
    showAll: () => setValues({ only: null }),
    isNarrowed:
      filters.conditions.length > 0 || Boolean(search ?? start ?? end ?? only),
    clear: () =>
      setValues({
        only: null,
        filters: null,
        saved: null,
        search: null,
        start: null,
        end: null,
      }),
  };
}

export type ListState = ReturnType<typeof useListState>;
