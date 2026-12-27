import { useCallback } from 'react';

import { paths, useAddressState } from '@/navigation';

/** The category whose panel is open. It is in the address. */
export function useOpenCategory() {
  const [categoryId, setCategoryId] = useAddressState('category');
  const close = useCallback(() => setCategoryId(null), [setCategoryId]);
  return {
    categoryId,
    open: (id: string) => setCategoryId(id, { isStep: categoryId === null }),
    close,
  };
}

/** The budget with a category open. Going there closes the dialog that is open. */
export function categoryPath(month: string, categoryId: string): string {
  return `${paths.budget(month)}&${new URLSearchParams({ category: categoryId })}`;
}
