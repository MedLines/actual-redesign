import { useMemo } from 'react';

import { groupPayees } from './payeeGroups';
import { usePayeeTotals } from './usePayeeTotals';

import type { TableSort } from '@/design-system';
import { useAddressState } from '@/navigation';

const biggestFirst: TableSort = { columnId: 'total', direction: 'desc' };

function readSort(text: string | null): TableSort {
  const [columnId, direction] = text?.split(':') ?? [];
  return columnId && (direction === 'asc' || direction === 'desc')
    ? { columnId, direction }
    : biggestFirst;
}

/** The payees that fit the search, in groups. The address holds what you chose. */
export function usePayeeList() {
  const { data: payees, isError, refetch } = usePayeeTotals();
  const [search, setSearch] = useAddressState('search');
  const [sortText, setSortText] = useAddressState('sort');
  const [show, setShow] = useAddressState('show');
  const onlyUnused = show === 'unused';
  const wanted = (search ?? '').trim().toLowerCase();

  const groups = useMemo(() => {
    const visible = payees?.filter(
      ({ name, isUnused }) =>
        name.toLowerCase().includes(wanted) && (!onlyUnused || isUnused),
    );
    return visible && groupPayees(visible, readSort(sortText));
  }, [payees, wanted, onlyUnused, sortText]);

  return {
    /** All of them, whatever the search says. */
    payees,
    groups,
    search: search ?? '',
    setSearch: (text: string) => setSearch(text || null),
    sort: readSort(sortText),
    setSort: ({ columnId, direction }: TableSort) =>
      setSortText(`${columnId}:${direction}`),
    onlyUnused,
    setOnlyUnused: (isOn: boolean) => setShow(isOn ? 'unused' : null),
    isError,
    retry: refetch,
  };
}
