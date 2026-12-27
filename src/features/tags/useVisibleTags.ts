import { useMemo } from 'react';

import { useTagTotals } from './useTagTotals';

import { usePreferences } from '@/data';
import { useAddressState } from '@/navigation';

/** The tags that fit the search, without the hidden ones unless they are shown. */
export function useVisibleTags() {
  const { data: allTags, isError, refetch } = useTagTotals();
  const { data: preferences } = usePreferences();
  const [search, setSearch] = useAddressState('search');
  const showsHidden = preferences?.['show-hidden-tags'] === 'true';
  const wanted = (search ?? '').trim().replace(/^#/, '').toLowerCase();

  const tags = useMemo(
    () =>
      allTags?.filter(
        ({ tag, description, hidden }) =>
          (showsHidden || !hidden) &&
          `${tag}\n${description ?? ''}`.toLowerCase().includes(wanted),
      ),
    [allTags, showsHidden, wanted],
  );

  return {
    tags,
    hiddenCount: allTags?.filter(({ hidden }) => hidden).length ?? 0,
    search: search ?? '',
    setSearch: (text: string) => setSearch(text || null),
    isError,
    retry: refetch,
  };
}
